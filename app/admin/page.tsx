import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import VitalTiles from "@/components/VitalTiles";
import type { Vital } from "@/lib/data";
import {
  fetchRegistrations,
  formatDateTime,
  formatPhone,
  getAdminSession,
  roleLabel,
  type RegistrationRow,
} from "@/lib/admin";
import { removeTeam, signOut } from "./actions";
import SignInForm from "./SignInForm";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Messages after an edit or removal (set by the actions in actions.ts). */
const STATUS_MESSAGES: Record<string, { text: string; tone: "ok" | "error" }> = {
  saved: { text: "Changes saved.", tone: "ok" },
  removed: { text: "Team removed.", tone: "ok" },
  missing: { text: "That team no longer exists. It may already have been removed.", tone: "error" },
  error: { text: "Something went wrong. The team was not changed. Please try again.", tone: "error" },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPage({ searchParams }: Props) {
  const session = await getAdminSession();
  const { status } = await searchParams;
  const notice = typeof status === "string" ? STATUS_MESSAGES[status] : undefined;

  if (session.status === "unconfigured") {
    return (
      <AdminShell kicker="ADMIN · OFFLINE" title="Admin">
        <p className="page-intro">
          The database is not connected, so the admin panel is off. To turn it on, copy
          .env.example to .env.local, fill in NEXT_PUBLIC_SUPABASE_URL and
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then restart the server.
        </p>
      </AdminShell>
    );
  }

  if (session.status === "signed-out") {
    return (
      <AdminShell kicker="ADMIN · RESTRICTED" title="Admin sign in" intro="For organizers only. Sign in to see the registrations.">
        <section className="card admin-signin-card" aria-labelledby="signin-title">
          <div className="card__bar" aria-hidden="true">
            <span>AUTH // ORGANIZERS</span>
          </div>
          <div className="card__body">
            <h2 id="signin-title" className="card__title">
              Sign in
            </h2>
            <SignInForm />
          </div>
        </section>
      </AdminShell>
    );
  }

  if (session.status === "not-admin") {
    return (
      <AdminShell kicker="ADMIN · NO ACCESS" title="No admin access">
        <p className="page-intro">
          You are signed in as {session.email}, but this account is not an admin. Ask an
          organizer to give it admin access, or sign in with another account.
        </p>
        <SignOutButton />
      </AdminShell>
    );
  }

  let registrations: RegistrationRow[];
  try {
    registrations = await fetchRegistrations(session.supabase);
  } catch (error) {
    console.error("[admin]", error);
    return (
      <AdminShell kicker="ADMIN · ERROR" title="Registrations">
        <div className="form-alert" role="alert">
          <p className="form-alert__title">
            The registrations could not be loaded. Refresh the page to try again.
          </p>
        </div>
      </AdminShell>
    );
  }

  const participantCount = registrations.reduce((sum, r) => sum + r.participants.length, 0);
  const stats: Vital[] = [
    { label: "TEAMS", value: String(registrations.length), tone: "green" },
    { label: "PARTICIPANTS", value: String(participantCount), tone: "blue" },
    {
      label: "AVG TEAM SIZE",
      value: registrations.length ? (participantCount / registrations.length).toFixed(1) : "–",
      tone: "yellow",
    },
    {
      label: "LATEST SIGN-UP",
      value: registrations.length ? formatDateTime(registrations[0].created_at) : "–",
      tone: "pink",
    },
  ];

  return (
    <AdminShell
      kicker={
        session.email
          ? `ADMIN · SIGNED IN AS ${session.email.toUpperCase()}`
          : "ADMIN · OPEN ACCESS (PROOF OF CONCEPT)"
      }
      title="Registrations"
      actions={
        (registrations.length > 0 || session.email) && (
          <>
            {registrations.length > 0 && (
              // Downloads, not pages: plain <a> elements so the browser saves the files.
              <>
                <a className="button button--primary" href="/admin/export?format=xlsx" download>
                  Download Excel
                </a>
                <a className="button button--secondary" href="/admin/export" download>
                  Download CSV
                </a>
              </>
            )}
            {session.email && <SignOutButton />}
          </>
        )
      }
    >
      {notice && (
        <div
          className={`admin-notice admin-notice--${notice.tone}`}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          <p>{notice.text}</p>
        </div>
      )}

      <section aria-label="Summary" className="admin-stats">
        <VitalTiles items={stats} />
      </section>

      {registrations.length === 0 ? (
        <div className="empty-state">
          <p className="label">STATUS // NO DATA</p>
          <p className="empty-state__text">No registrations yet.</p>
        </div>
      ) : (
        <ol className="admin-list" aria-label="Registrations, newest first">
          {registrations.map((registration, index) => (
            <li key={registration.id}>
              <RegistrationCard
                registration={registration}
                number={registrations.length - index}
              />
            </li>
          ))}
        </ol>
      )}
    </AdminShell>
  );
}

function AdminShell({
  kicker,
  title,
  intro,
  actions,
  children,
}: {
  kicker: string;
  title: string;
  intro?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container page">
      <header className="page-header admin-header">
        <p className="kicker admin-header__kicker">{kicker}</p>
        <h1 className="page-title">{title}</h1>
        {intro && <p className="page-intro">{intro}</p>}
        {actions && <div className="admin-header__actions">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="button button--secondary">
        Sign out
      </button>
    </form>
  );
}

/**
 * Two-step removal without JavaScript dialogs: "Remove" opens a confirmation with the real
 * button. Works with JavaScript turned off too (<details>).
 */
function RemoveTeam({ registration, size }: { registration: RegistrationRow; size: number }) {
  return (
    <details className="admin-remove">
      <summary className="button button--danger button--compact" aria-label={`Remove ${registration.team_name}`}>
        Remove
      </summary>
      <div className="admin-remove__panel">
        <p>
          Remove <strong>{registration.team_name}</strong> and its {size}{" "}
          {size === 1 ? "person" : "people"}? This cannot be undone.
        </p>
        <form action={removeTeam}>
          <input type="hidden" name="id" value={registration.id} />
          <button type="submit" className="button button--danger-solid button--compact">
            Yes, remove team
          </button>
        </form>
      </div>
    </details>
  );
}

function RegistrationCard({ registration, number }: { registration: RegistrationRow; number: number }) {
  const titleId = `team-${registration.id}`;
  const size = registration.participants.length;

  return (
    <article className="card" aria-labelledby={titleId}>
      <div className="card__bar admin-card__bar">
        <span>#{String(number).padStart(3, "0")}</span>
        <span>
          <time dateTime={registration.created_at}>{formatDateTime(registration.created_at)}</time>
        </span>
      </div>
      <div className="card__body">
        <div className="admin-card__head">
          <h2 id={titleId} className="card__title admin-card__title">
            {registration.team_name}
            <span className="admin-card__size">
              {size} {size === 1 ? "person" : "people"}
            </span>
          </h2>
          <div className="admin-card__actions">
            <Link
              href={`/admin/teams/${registration.id}`}
              className="button button--secondary button--compact"
              aria-label={`Edit ${registration.team_name}`}
            >
              Edit
            </Link>
            <RemoveTeam registration={registration} size={size} />
          </div>
        </div>
        {/* A table where it fits, otherwise (phones) one block per person. CSS picks one. */}
        <div className="admin-members">
          <div
            className="table-scroll admin-members__table"
            role="region"
            aria-label={`Members of ${registration.team_name}`}
            tabIndex={0}
          >
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                  <th scope="col">University</th>
                  <th scope="col">Program</th>
                </tr>
              </thead>
              <tbody>
                {registration.participants.map((person) => (
                  <tr key={person.position}>
                    <td className="admin-table__role">{roleLabel(person.position)}</td>
                    <th scope="row">{person.full_name}</th>
                    <td className="admin-table__phone">
                      <a href={`tel:${person.phone}`}>{formatPhone(person.phone)}</a>
                    </td>
                    <td>{person.university}</td>
                    <td>{person.program}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="admin-people admin-members__list" aria-label={`Members of ${registration.team_name}`}>
            {registration.participants.map((person) => (
              <li key={person.position} className="admin-person">
                <p className="admin-person__role">{roleLabel(person.position)}</p>
                <p className="admin-person__name">{person.full_name}</p>
                <dl className="admin-person__details">
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href={`tel:${person.phone}`}>{formatPhone(person.phone)}</a>
                    </dd>
                  </div>
                  <div>
                    <dt>University</dt>
                    <dd>{person.university}</dd>
                  </div>
                  <div>
                    <dt>Program</dt>
                    <dd>{person.program}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
