import {
  HONEYPOT_FIELD,
  validateRegistration,
  type FieldErrors,
  type Registration,
} from "@/lib/validation";
import { createAnonymousClient } from "@/lib/supabase/server";

/**
 * POST /api/register
 *
 * Accepts JSON (sent by the form when JavaScript runs) or a regular
 * urlencoded form post (fallback when JavaScript is off).
 *
 * JSON responses:
 *   200 { ok: true }
 *   400 { ok: false, message, errors? }   validation / malformed input
 *   500 { ok: false, message }            could not be saved
 *   413 / 415                              body too large / unsupported type
 *
 * Form posts are answered with a 303 redirect back to /register?status=...
 */

const MAX_BODY_BYTES = 16 * 1024;

type ErrorBody = { ok: false; message: string; errors?: FieldErrors };

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const isForm = contentType.includes("application/x-www-form-urlencoded");

  if (!isJson && !isForm) {
    return json(415, { ok: false, message: "Unsupported content type. Send JSON or a form post." });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return fail(isJson, 413, { ok: false, message: "The submission is too large." });
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fail(isJson, 400, { ok: false, message: "Could not read the submission." });
  }

  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return fail(isJson, 413, { ok: false, message: "The submission is too large." });
  }

  let input: Record<string, unknown>;
  if (isJson) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return json(400, { ok: false, message: "The submission is not valid JSON." });
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json(400, { ok: false, message: "Expected a JSON object with the form fields." });
    }
    input = parsed as Record<string, unknown>;
  } else {
    input = Object.fromEntries(new URLSearchParams(raw));
  }

  // Honeypot: bots fill every field. Pretend it worked, but store nothing.
  const honeypot = input[HONEYPOT_FIELD];
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return succeed(isJson);
  }

  const result = validateRegistration(input);
  if (!result.ok) {
    return fail(isJson, 400, {
      ok: false,
      message: "Some fields need your attention.",
      errors: result.errors,
    });
  }

  try {
    await saveRegistration(result.data);
  } catch (error) {
    console.error("[register] Failed to save registration", error);
    return fail(isJson, 500, {
      ok: false,
      message: "Something went wrong on our side. Please try again in a few minutes.",
    });
  }

  return succeed(isJson);
}

/**
 * Saves the registration in Supabase through the submit_registration() database function,
 * which stores the team and all its members together (all or nothing). Visitors cannot
 * read or change the tables; only admins can read them (see supabase/migrations).
 * Throws if saving fails, so the visitor sees an error message instead of a false success.
 */
async function saveRegistration(registration: Registration): Promise<void> {
  const supabase = createAnonymousClient();
  if (!supabase) {
    // Running locally without the Supabase keys: keep the form usable for development by
    // printing the sign-up in the terminal instead of saving it.
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[register] Supabase keys are missing (see .env.example), so this registration was NOT saved:",
        registration,
      );
      return;
    }
    // In production a sign-up must never be silently lost: show the visitor an error.
    throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  }

  const members = [registration, ...registration.teammates].map((person) => ({
    full_name: person.fullName,
    phone: person.phone,
    university: person.university,
    program: person.program,
  }));

  const { error } = await supabase.rpc("submit_registration", {
    p_team_name: registration.teamName,
    p_members: members,
  });

  if (error) {
    throw new Error(`Supabase rejected the registration: ${error.code} ${error.message}`);
  }
}

/* ------------------------------------------------------------------ */

function json(status: number, body: { ok: true } | ErrorBody) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function redirect(status: "success" | "error") {
  // Relative Location headers are valid and resolved by the browser.
  return new Response(null, {
    status: 303,
    headers: { Location: `/register?status=${status}#registration`, "Cache-Control": "no-store" },
  });
}

function succeed(isJson: boolean) {
  return isJson ? json(200, { ok: true }) : redirect("success");
}

function fail(isJson: boolean, status: number, body: ErrorBody) {
  return isJson ? json(status, body) : redirect("error");
}
