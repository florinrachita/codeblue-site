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
/* FAQ page                                                            */
/* ------------------------------------------------------------------ */

export type FaqItem = {
  question: string;
  answer: string;
};

/** Questions and answers on /faq, in Romanian, as supplied by the organizers. */
export const faqItems: FaqItem[] = [
  {
    question: "Ce este CODE BLUE Hackathon?",
    answer:
      "CODE BLUE este o competiție de idei și soluții organizată la UMFST „George Emil Palade” din Târgu Mureș. Scopul ei este să apropie studenții din medicină de cei din tehnic și să îi pună să rezolve, într-un timp scurt, provocări concrete cu care se confruntă sistemul de sănătate.",
  },
  {
    question: "Cine poate participa?",
    answer:
      "Evenimentul este deschis studenților (licență și master) pasionați de medicină, inginerie medicală, IT, electronică, design sau antreprenoriat. Nu ai nevoie de experiență anterioară în hackathoane, contează doar să vrei să înveți și să lucrezi în echipă.",
  },
  {
    question: "Trebuie să plătesc o taxă de participare?",
    answer:
      "Da, evenimentul implică o taxă de participare. Detaliile exacte privind înscrierea și achitarea taxei vor fi comunicate oficial, urmând ca toți participanții să primească și regulamentul complet.",
  },
  {
    question: "Cu cine voi lucra în echipă?",
    answer:
      "Vei colabora cu studenți din domenii complementare medicină, inginerie medicală, IT, electronică, design sau antreprenoriat. Tocmai această combinație de perspective face experiența mai valoroasă și mai aproape de realitate.",
  },
  {
    question: "Ce se întâmplă după înscriere?",
    answer:
      "După ce te înscrii, vei primi oficial toate detaliile legate de participare, achitarea taxei și regulamentul complet. Până atunci, stai aproape mai avem multe de anunțat.",
  },
  {
    question: "Ce fel de provocări voi rezolva?",
    answer:
      "Vei lucra la provocări reale din sistemul de sănătate, cu accent pe soluții practice și aplicabile. Scopul este să aduci împreună perspectiva medicală cu cea tehnică și să transformi ideea într-o soluție cu impact real.",
  },
  {
    question: "Cât durează evenimentul?",
    answer:
      "Este o competiție de două zile, gândită să fie intensă și dinamică. Ai timp suficient să transformi o idee în concept, dar și să testezi și să îți prezinți soluția.",
  },
  {
    question: "Ce înseamnă mai exact formatul de hackathon?",
    answer:
      "Înseamnă că vii cu o echipă (sau intri într-una la fața locului), primești o provocare reală și ai la dispoziție un timp limitat pentru a dezvolta o soluție concretă. Totul se bazează pe colaborare, rapiditate și gândire aplicată.",
  },
  {
    question: "Ce trebuie să pregătesc înainte de eveniment?",
    answer:
      "Nu trebuie să vii cu o soluție gata făcută. E suficient să ai o minte deschisă, chef de muncă în echipă și dorința de a învăța. Restul provocările, resursele și cadrele vin din partea organizatorilor.",
  },
];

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
