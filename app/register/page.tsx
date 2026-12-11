import type { Metadata } from "next";
import { event } from "@/lib/data";
import SmartLink from "@/components/SmartLink";
import { pageMetadata } from "@/lib/metadata";
import RegisterForm, { type InitialStatus } from "./RegisterForm";

export const metadata: Metadata = pageMetadata({
  title: "Register",
  description: `Register for ${event.fullName}, ${event.dates} in ${event.city}. Registration closes ${event.registrationDeadline}.`,
  path: "/register",
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function RegisterPage({ searchParams }: Props) {
  // ?status=success|error is set by /api/register when the form is posted without JavaScript.
  const { status } = await searchParams;
  const initialStatus: InitialStatus =
    status === "success" ? "success" : status === "error" ? "error" : "idle";

  return (
    <div className="container page">
      <header className="page-header">
        <p className="kicker">
          REGISTRATION · CLOSES {event.registrationDeadline.toUpperCase()}
        </p>
        <h1 className="page-title">Register</h1>
        <p className="page-intro">
          Sign up for {event.name}, {event.dates} in {event.city}. All fields are required.
        </p>
      </header>

      <div className="register-layout">
        <section className="card" id="registration" aria-label="Registration form">
          <div className="card__bar" aria-hidden="true">
            <span>FORM // PARTICIPANT DATA</span>
          </div>
          <div className="card__body">
            <RegisterForm initialStatus={initialStatus} />
          </div>
        </section>

        <aside className="card" aria-labelledby="details-title">
          <div className="card__bar" aria-hidden="true">
            <span>INFO // EVENT</span>
          </div>
          <div className="card__body side-card">
            <h2 id="details-title" className="card__title">
              Key dates
            </h2>
            <dl className="key-dates">
              <div>
                <dt>REGISTRATION CLOSES</dt>
                <dd>{event.registrationDeadline}</dd>
              </div>
              <div>
                <dt>EVENT</dt>
                <dd>{event.dates}</dd>
              </div>
              <div>
                <dt>LOCATION</dt>
                <dd>{event.city}</dd>
              </div>
            </dl>
            <SmartLink className="text-link" href={event.announcementUrl} external>
              Read the announcement
            </SmartLink>
          </div>
        </aside>
      </div>
    </div>
  );
}
