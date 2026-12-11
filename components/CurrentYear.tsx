"use client";

import { useEffect, useState } from "react";

/**
 * The current year, never hardcoded. Pages are prerendered when the site is built, so the
 * server passes the build year as `initial` and the browser replaces it with today's year
 * (e.g. on a page built in December and visited in January).
 */
export default function CurrentYear({ initial }: { initial: number }) {
  const [year, setYear] = useState(initial);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
