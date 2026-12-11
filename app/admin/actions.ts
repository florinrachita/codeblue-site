"use server";

import { redirect } from "next/navigation";
import { getAdminSession, isRegistrationId } from "@/lib/admin";
import { createSessionClient } from "@/lib/supabase/server";
import { validateRegistration, type FieldErrors } from "@/lib/validation";

export type SignInState = { message: string | null; email: string };

export async function signIn(_previous: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { message: "Enter your email and password.", email };
  }

  const supabase = await createSessionClient();
  if (!supabase) {
    return { message: "Sign-in is not available: the database is not configured.", email };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Same message for a wrong email or password, so it doesn't reveal which accounts exist.
    const message =
      error.status === 429
        ? "Too many attempts. Wait a few minutes and try again."
        : "The email or password is incorrect.";
    return { message, email };
  }

  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase?.auth.signOut();
  redirect("/admin");
}

/* ---------- Editing and removing teams ---------- */

export type EditTeamState = {
  /** A problem with the whole form (not tied to one field). */
  message: string | null;
  errors: FieldErrors;
  /** What was submitted, so the form keeps it after an error. */
  values: Record<string, string>;
};

/** Saves an edited team: team name, the person who registered and 0-3 teammates. */
export async function updateTeam(
  _previous: EditTeamState,
  formData: FormData,
): Promise<EditTeamState> {
  const id = String(formData.get("id") ?? "");
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && key !== "id" && !key.startsWith("$")) values[key] = value;
  }
  const fail = (message: string): EditTeamState => ({ message, errors: {}, values });

  const session = await getAdminSession();
  if (session.status !== "admin") return fail("You are not allowed to change registrations.");
  if (!isRegistrationId(id)) return fail("This team could not be found.");

  const result = validateRegistration(values, { requireConsent: false });
  if (!result.ok) return { message: null, errors: result.errors, values };

  const team = result.data;
  const { error } = await session.supabase.rpc("update_registration", {
    p_id: id,
    p_team_name: team.teamName,
    p_members: [team, ...team.teammates].map((person) => ({
      full_name: person.fullName,
      phone: person.phone,
      university: person.university,
      program: person.program,
    })),
  });

  if (error) {
    if (error.code === "P0002") return fail("This team no longer exists. It may have been removed.");
    if (error.code === "23505") return fail("Two people in this team have the same phone number.");
    console.error("[admin] Could not update registration", id, error);
    return fail("The changes could not be saved. Please try again.");
  }

  redirect(`/admin?status=saved#team-${id}`);
}

/** Removes a team and everyone in it. */
export async function removeTeam(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const session = await getAdminSession();
  if (session.status !== "admin" || !isRegistrationId(id)) redirect("/admin?status=error");

  const { data, error } = await session.supabase
    .from("registrations")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("[admin] Could not remove registration", id, error);
    redirect("/admin?status=error");
  }
  redirect(data.length > 0 ? "/admin?status=removed" : "/admin?status=missing");
}
