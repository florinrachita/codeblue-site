/**
 * All event content lives here. Edit this file to update the site.
 *
 * Rule of thumb: only publish confirmed facts. Anything unknown stays as a
 * [BRACKETED PLACEHOLDER] until the organizers confirm it.
 *
 * Links left as a [PLACEHOLDER] are shown as plain, non-clickable text;
 * they become real links as soon as you fill them in.
 */

/* ------------------------------------------------------------------ */
/* Event                                                               */
/* ------------------------------------------------------------------ */

export const event = {
  name: "CODE BLUE",
  fullName: "CODE BLUE: Medical Engineering Innovation Hackathon",
  subtitle:
    "Medical Engineering Innovation Hackathon. Where medicine and engineering solve real problems.",

  /** Days, month and year. Also shown uppercase above the home page title. */
  dates: "[DATES]",
  city: "Târgu Mureș",
  registrationDeadline: "[REGISTRATION DEADLINE]",

  announcementUrl: "[ANNOUNCEMENT URL]",

  /** Organizing body. Also shown in the ORGANIZER tile on the home page. */
  organizer: "LSTGM",
  /** Also used in the header: "CODE BLUE // <university>". */
  university: "UMFST",
};

/* ------------------------------------------------------------------ */
/* Site                                                                */
/* ------------------------------------------------------------------ */

export const site = {
  /** Public URL of the deployed site (set NEXT_PUBLIC_SITE_URL in production). */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Search engine / social share description, built from the event details. */
  description: `${event.fullName}, ${event.dates} in ${event.city}. Organized by ${event.organizer}.`,
  /** Open Graph / social share image, served from /public. */
  ogImage: "/banner.jpg",
  ogImageAlt: "CODE BLUE: Medical Engineering Innovation Hackathon banner",
};

/* ------------------------------------------------------------------ */
/* Organization logos (home page, above the title)                     */
/* ------------------------------------------------------------------ */

export type Logo = {
  src: string;
  alt: string;
  /** Intrinsic pixel size of the file, used to reserve space while loading. */
  width: number;
  height: number;
};

/**
 * White-on-transparent logos in /public/logos. The current files were cut out
 * of the event banner; replace them with the official artwork (same names) for
 * sharper results, and update width/height to match.
 */
export const organizationLogos: Logo[] = [
  { src: "/logos/lstgm.png", alt: "LSTGM logo", width: 128, height: 126 },
  { src: "/logos/umfst.png", alt: "UMFST logo", width: 126, height: 126 },
];

/* ------------------------------------------------------------------ */
/* Home page "vital sign" tiles                                        */
/* ------------------------------------------------------------------ */

export type Tone = "green" | "blue" | "yellow" | "pink";

export type Vital = {
  label: string;
  value: string;
  tone: Tone;
};

export const vitals: Vital[] = [
  { label: "DATE", value: "[DATES]", tone: "green" },
  { label: "FORMAT", value: "COMPETITIVE", tone: "blue" },
  { label: "FOCUS", value: "REAL-WORLD USE", tone: "yellow" },
  { label: "ORGANIZER", value: event.organizer, tone: "pink" },
];

/* ------------------------------------------------------------------ */
/* Registration form                                                   */
/* ------------------------------------------------------------------ */

export const consentText =
  "I agree that the organizers may store and use the information in this form to manage the registration for CODE BLUE. If I added teammates, they agree to me sharing their details.";

/* ------------------------------------------------------------------ */
/* Pages that have no content yet                                      */
/* ------------------------------------------------------------------ */

/** Text shown in the empty panel on each page until it gets real content. */
export const emptyPages = {
  schedule: { kicker: `SCHEDULE · ${event.dates.toUpperCase()}`, placeholder: "[SCHEDULE]" },
  faq: { kicker: "FREQUENTLY ASKED QUESTIONS", placeholder: "[QUESTIONS AND ANSWERS]" },
  partners: { kicker: "PARTNERS", placeholder: "[PARTNERS]" },
  organizers: { kicker: `ORGANIZERS · ${event.city.toUpperCase()}`, placeholder: "[ORGANIZERS]" },
};

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/register", label: "Register" },
  { href: "/schedule", label: "Schedule" },
  { href: "/faq", label: "FAQ" },
  { href: "/partners", label: "Partners" },
  { href: "/organizers", label: "Organizers" },
] as const;

/** Shown at the right of the top bar, apart from the page links. Organizers only. */
export const adminLink = { href: "/admin", label: "Admin" } as const;
