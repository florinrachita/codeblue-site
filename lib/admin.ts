import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { cache } from "react";
import { createAnonymousClient, createSessionClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

/**
 * PROOF OF CONCEPT: the admin panel is open to anyone, with no sign-in.
 *
 * To bring the sign-in back:
 *   1. set this to true, and
 *   2. run supabase/revert-poc-public-admin.sql in the Supabase SQL Editor, which closes the
 *      database again. Skipping step 2 leaves every registration readable by anyone who has
 *      the publishable key (it is visible in the site's JavaScript).
 */
export const ADMIN_LOGIN_REQUIRED = false;

type Client = SupabaseClient<Database>;

export type AdminSession =
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "not-admin"; email: string }
  /** email is null when the panel is open to everyone (ADMIN_LOGIN_REQUIRED = false). */
  | { status: "admin"; email: string | null; supabase: Client };

/**
 * Who is using the admin area. The sign-in is checked with Supabase (getClaims verifies the
 * session token) and admin rights come from the public.admins table. The database enforces
 * the same rule with row level security, so this check is about showing the right screen.
 */
export const getAdminSession = cache(async (): Promise<AdminSession> => {
  if (!ADMIN_LOGIN_REQUIRED) {
    // No cookies are read on this path, so tell Next.js to render on every request instead
    // of freezing the registrations at build time.
    await connection();
    const supabase = createAnonymousClient();
    return supabase ? { status: "admin", email: null, supabase } : { status: "unconfigured" };
  }

  const supabase = await createSessionClient();
  if (!supabase) return { status: "unconfigured" };

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { status: "signed-out" };

  const email = typeof claims.email === "string" ? claims.email : "your account";
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) return { status: "not-admin", email };

  return { status: "admin", email, supabase };
});

export type ParticipantRow = {
  position: number;
  full_name: string;
  phone: string;
  university: string;
  program: string;
};

export type RegistrationRow = {
  id: string;
  created_at: string;
  team_name: string;
  participants: ParticipantRow[];
};

/** All registrations, newest first, each with its people in form order. */
export async function fetchRegistrations(supabase: Client): Promise<RegistrationRow[]> {
  const { data, error } = await supabase
    .from("registrations")
    .select("id, created_at, team_name, participants(position, full_name, phone, university, program)")
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "participants", ascending: true });

  if (error) throw new Error(`Could not load registrations: ${error.message}`);
  return data ?? [];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** True for something shaped like a registration id (a UUID). */
export function isRegistrationId(value: string): boolean {
  return UUID.test(value);
}

/** One registration with its people in form order, or null if there is none with this id. */
export async function fetchRegistration(
  supabase: Client,
  id: string,
): Promise<RegistrationRow | null> {
  if (!isRegistrationId(id)) return null;

  const { data, error } = await supabase
    .from("registrations")
    .select("id, created_at, team_name, participants(position, full_name, phone, university, program)")
    .eq("id", id)
    .order("position", { referencedTable: "participants", ascending: true })
    .maybeSingle();

  if (error) throw new Error(`Could not load registration ${id}: ${error.message}`);
  return data;
}

/** "Registered" for the person who filled in the form, "Teammate 1-3" for the others. */
export function roleLabel(position: number): string {
  return position === 0 ? "Registered" : `Teammate ${position}`;
}

/** 0712345678 → "0712 345 678" (easier to read, and spreadsheets keep the leading 0). */
export function formatPhone(phone: string): string {
  return /^\d{10}$/.test(phone) ? `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}` : phone;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Bucharest",
});

const sortableDateFormat = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Bucharest",
});

/** "2026-12-11 17:28" in Romanian time: sorts correctly as text in spreadsheets. */
export function formatSortableDateTime(iso: string): string {
  return sortableDateFormat.format(new Date(iso));
}

/** Date and time in Romanian time, where the event takes place. */
export function formatDateTime(iso: string): string {
  return dateFormat.format(new Date(iso));
}
