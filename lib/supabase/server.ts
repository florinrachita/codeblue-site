import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";
import type { Database } from "./database.types";

/**
 * Client that acts as the signed-in user (session kept in cookies). Use it in Server
 * Components, Server Actions and Route Handlers that need to know who is signed in.
 * Returns null when Supabase is not configured.
 */
export async function createSessionClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();

  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy
          // (proxy.ts) refreshes the session on /admin requests, so this can be ignored.
        }
      },
    },
  });
}

/**
 * Client with no user session, acting as an anonymous visitor. Used to save registrations,
 * which visitors may only do through the submit_registration() database function.
 */
export function createAnonymousClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createPlainClient<Database>(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
