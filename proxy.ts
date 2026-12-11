import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** Refreshes the Supabase sign-in session. Only the admin area uses sign-in. */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
