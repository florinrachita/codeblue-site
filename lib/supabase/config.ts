/**
 * Supabase connection settings from the environment (.env.local or the host's settings).
 * Returns null when they are missing or unusable: the site then still runs, without the
 * database (sign-ups are only printed in the terminal during local development, and the
 * admin panel is off).
 */
export function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;

  try {
    const { protocol } = new URL(url);
    if (protocol !== "https:" && protocol !== "http:") return null;
  } catch {
    return null;
  }
  return { url, key };
}
