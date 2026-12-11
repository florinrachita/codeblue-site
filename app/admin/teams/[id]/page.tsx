import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { fetchRegistration, formatDateTime, getAdminSession } from "@/lib/admin";
import { teammateField, TEAMMATE_NUMBERS } from "@/lib/validation";
import EditTeamForm from "./EditTeamForm";

export const metadata: Metadata = {
  title: "Edit team",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

export default async function EditTeamPage({ params }: Props) {
  const { id } = await params;
  const session = await getAdminSession();
  // Signed out, not an admin or no database: /admin shows the right screen for each.
  if (session.status !== "admin") redirect("/admin");

  const registration = await fetchRegistration(session.supabase, id);
  if (!registration) notFound();

  // Same field names as the registration form, so the same validation applies.
  const [registrant, ...teammates] = registration.participants;
  const initialValues: Record<string, string> = {
    fullName: registrant?.full_name ?? "",
    phone: registrant?.phone ?? "",
    university: registrant?.university ?? "",
    program: registrant?.program ?? "",
    teamName: registration.team_name,
    teammates: String(teammates.length),
  };
  TEAMMATE_NUMBERS.forEach((n, i) => {
    const mate = teammates[i];
    initialValues[teammateField(n, "Name")] = mate?.full_name ?? "";
    initialValues[teammateField(n, "Phone")] = mate?.phone ?? "";
    initialValues[teammateField(n, "University")] = mate?.university ?? "";
    initialValues[teammateField(n, "Program")] = mate?.program ?? "";
  });

  return (
    <div className="container page">
      <header className="page-header">
        <p className="kicker">
          <Link href="/admin" className="text-link">
            ← All registrations
          </Link>
        </p>
        <h1 className="page-title admin-edit__title">Edit {registration.team_name}</h1>
        <p className="page-intro">Registered {formatDateTime(registration.created_at)}.</p>
      </header>

      <section className="card admin-edit" aria-label="Team details">
        <div className="card__bar" aria-hidden="true">
          <span>EDIT // TEAM</span>
        </div>
        <div className="card__body">
          <EditTeamForm id={registration.id} initialValues={initialValues} />
        </div>
      </section>
    </div>
  );
}
