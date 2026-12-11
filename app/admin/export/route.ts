import {
  fetchRegistrations,
  formatPhone,
  formatSortableDateTime,
  getAdminSession,
  roleLabel,
} from "@/lib/admin";
import { buildXlsx, type XlsxColumn } from "@/lib/xlsx";

/**
 * GET /admin/export              → CSV
 * GET /admin/export?format=xlsx  → Excel workbook
 *
 * One row per person, for admins only. Phone numbers are written as "0712 345 678" so
 * spreadsheets keep the leading 0.
 */
const COLUMNS: XlsxColumn[] = [
  { header: "Registered at (Romania time)", width: 30 },
  { header: "Team", width: 28 },
  { header: "Role", width: 12 },
  { header: "Full name", width: 28 },
  { header: "Phone", width: 15 },
  { header: "University", width: 34 },
  { header: "Program", width: 28 },
];

export async function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format") === "xlsx" ? "xlsx" : "csv";

  const session = await getAdminSession();
  if (session.status !== "admin") {
    return text("Sign in as an admin to download registrations.", session.status === "not-admin" ? 403 : 401);
  }

  let registrations;
  try {
    registrations = await fetchRegistrations(session.supabase);
  } catch (error) {
    console.error("[admin/export]", error);
    return text("The registrations could not be loaded. Try again.", 500);
  }

  const rows = registrations.flatMap((registration) =>
    registration.participants.map((person) => [
      formatSortableDateTime(registration.created_at),
      registration.team_name,
      roleLabel(person.position),
      person.full_name,
      formatPhone(person.phone),
      person.university,
      person.program,
    ]),
  );
  const filename = `codeblue-registrations-${new Date().toISOString().slice(0, 10)}`;

  if (format === "xlsx") {
    const workbook = buildXlsx("Registrations", COLUMNS, rows);
    // Copy into a plain ArrayBuffer-backed array (what Response expects).
    return new Response(new Uint8Array(workbook), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // The BOM makes Excel read the file as UTF-8 (names with ă, â, î, ș, ț).
  const header = COLUMNS.map((c) => c.header);
  const csv = "﻿" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

function text(body: string, status: number) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

/** Quotes a value for CSV and stops spreadsheets from running it as a formula. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
