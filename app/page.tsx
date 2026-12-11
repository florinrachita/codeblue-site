import type { Metadata } from "next";
import Link from "next/link";
import CodeBlueLogo from "@/components/CodeBlueLogo";
import EcgLine from "@/components/EcgLine";
import VitalTiles from "@/components/VitalTiles";
import { event, organizationLogos, vitals } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ path: "/" });

export default function HomePage() {
  return (
    <>
      <section className="hero container" aria-labelledby="hero-title">
        <ul className="org-logos" aria-label="Organizations">
          {organizationLogos.map((logo) => (
            <li key={logo.src}>
              {/* Plain <img>: small static files, no optimization needed. */}
              <img
                className="org-logos__img"
                src={logo.src}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
              />
            </li>
          ))}
        </ul>
        <p className="kicker">
          {event.dates.toUpperCase()} · {event.city.toUpperCase()}
        </p>
        <h1 id="hero-title" className="hero__title">
          <CodeBlueLogo />
        </h1>
        <p className="hero__subtitle">{event.subtitle}</p>
        <div className="hero__actions">
          <Link href="/register" className="button button--primary">
            Register now
          </Link>
          <p className="hero__note">Registration closes {event.registrationDeadline}</p>
        </div>
      </section>

      <EcgLine />

      <section className="container vitals-section" aria-labelledby="vitals-title">
        <h2 id="vitals-title" className="sr-only">
          Event at a glance
        </h2>
        <VitalTiles items={vitals} />
      </section>
    </>
  );
}
