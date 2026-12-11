/**
 * Registration validation, shared by the API route (authoritative) and the
 * form (instant feedback). Keep this file free of server-only imports.
 */

/** Teams have at most 4 people: the person registering plus up to 3 teammates. */
export const MAX_TEAMMATES = 3;

export const TEAMMATE_NUMBERS = [1, 2, 3] as const;
export type TeammateNumber = (typeof TEAMMATE_NUMBERS)[number];

/** The details collected for each teammate (the same as for the person registering). */
export const TEAMMATE_PARTS = ["Name", "Phone", "University", "Program"] as const;
export type TeammatePart = (typeof TEAMMATE_PARTS)[number];

export type TeammateFieldName = `teammate${TeammateNumber}${TeammatePart}`;

/** Form field name for one teammate detail, e.g. teammateField(2, "Phone") → "teammate2Phone". */
export function teammateField(n: TeammateNumber, part: TeammatePart): TeammateFieldName {
  return `teammate${n}${part}`;
}

type BaseFieldName =
  | "fullName"
  | "phone"
  | "university"
  | "program"
  | "teamName"
  | "teammates"
  | "consent";

export type FieldName = BaseFieldName | TeammateFieldName;

/** Every field, in the order it appears in the form (used to focus the first error). */
export const FIELD_NAMES: readonly FieldName[] = [
  "fullName",
  "phone",
  "university",
  "program",
  "teamName",
  "teammates",
  ...TEAMMATE_NUMBERS.flatMap((n) => TEAMMATE_PARTS.map((part) => teammateField(n, part))),
  "consent",
];

/** Name of the hidden anti-spam field. Real people never fill it in. */
export const HONEYPOT_FIELD = "website";

export type Teammate = {
  fullName: string;
  /** Always stored as 07xxxxxxxx. */
  phone: string;
  university: string;
  program: string;
};

export type Registration = {
  fullName: string;
  /** Always stored as 07xxxxxxxx. */
  phone: string;
  university: string;
  program: string;
  teamName: string;
  /** 0 to MAX_TEAMMATES entries. */
  teammates: Teammate[];
  consent: true;
};

export type FieldErrors = Partial<Record<FieldName, string>>;

export type ValidationResult =
  | { ok: true; data: Registration }
  | { ok: false; errors: FieldErrors };

export const LIMITS = {
  fullName: 100,
  /** Room for spaces or a +40 prefix, which are removed when the number is checked. */
  phone: 16,
  university: 150,
  program: 150,
  teamName: 80,
} as const;

/** The required phone format: Romanian mobile number, 10 digits starting with 07. */
export const PHONE_FORMAT = "07xxxxxxxx";

/**
 * Returns the phone number as 07xxxxxxxx, or null if it is not a valid number in that
 * format. Spaces, dots, dashes and brackets are ignored, and a +40 / 0040 country code is
 * turned into the leading 0 (so "+40 712 345 678" becomes "0712345678").
 */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+40")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("0040")) digits = "0" + digits.slice(4);
  return /^07\d{8}$/.test(digits) ? digits : null;
}

function text(value: unknown): string {
  if (typeof value === "number") return String(value);
  return typeof value === "string" ? value.trim() : "";
}

function isChecked(value: unknown): boolean {
  return value === true || value === "true" || value === "on" || value === "yes";
}

/** Number of teammates from the form; null if it is not a whole number from 0 to MAX_TEAMMATES. */
export function parseTeammateCount(value: unknown): number | null {
  const raw = text(value);
  if (raw === "") return 0;
  if (!/^\d$/.test(raw)) return null;
  const count = Number(raw);
  return count <= MAX_TEAMMATES ? count : null;
}

type ValidateOptions = {
  /** False when an admin edits a registration: consent was given when it was submitted. */
  requireConsent?: boolean;
};

export function validateRegistration(
  input: Record<string, unknown>,
  { requireConsent = true }: ValidateOptions = {},
): ValidationResult {
  const errors: FieldErrors = {};

  const fullName = text(input.fullName);
  const phone = text(input.phone);
  const normalizedPhone = normalizePhone(phone);
  const university = text(input.university);
  const program = text(input.program);
  const teamName = text(input.teamName);
  const teammateCount = parseTeammateCount(input.teammates);
  const consent = isChecked(input.consent);

  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name.";
  } else if (fullName.length > LIMITS.fullName) {
    errors.fullName = `Your name must be at most ${LIMITS.fullName} characters.`;
  }

  if (!phone) {
    errors.phone = "Please enter your phone number.";
  } else if (!normalizedPhone) {
    errors.phone = `Please enter your phone number in the format ${PHONE_FORMAT}.`;
  }

  if (university.length < 2) {
    errors.university = "Please enter your university.";
  } else if (university.length > LIMITS.university) {
    errors.university = `University must be at most ${LIMITS.university} characters.`;
  }

  if (program.length < 2) {
    errors.program = "Please enter your study program and year.";
  } else if (program.length > LIMITS.program) {
    errors.program = `Study program and year must be at most ${LIMITS.program} characters.`;
  }

  if (teamName.length < 2) {
    errors.teamName = "Please enter your team name.";
  } else if (teamName.length > LIMITS.teamName) {
    errors.teamName = `Team name must be at most ${LIMITS.teamName} characters.`;
  }

  const teammates: Teammate[] = [];
  if (teammateCount === null) {
    errors.teammates = `Please choose how many teammates you have, from 0 to ${MAX_TEAMMATES}.`;
  } else {
    // Numbers already used in this registration, to catch the same person entered twice.
    const usedPhones = new Set(normalizedPhone ? [normalizedPhone] : []);

    for (const n of TEAMMATE_NUMBERS.slice(0, teammateCount)) {
      const field = (part: TeammatePart) => teammateField(n, part);
      const mate: Teammate = {
        fullName: text(input[field("Name")]),
        phone: text(input[field("Phone")]),
        university: text(input[field("University")]),
        program: text(input[field("Program")]),
      };

      if (mate.fullName.length < 2) {
        errors[field("Name")] = `Please enter teammate ${n}'s full name.`;
      } else if (mate.fullName.length > LIMITS.fullName) {
        errors[field("Name")] = `Teammate ${n}'s name must be at most ${LIMITS.fullName} characters.`;
      }

      const matePhone = normalizePhone(mate.phone);
      if (!mate.phone) {
        errors[field("Phone")] = `Please enter teammate ${n}'s phone number.`;
      } else if (!matePhone) {
        errors[field("Phone")] =
          `Please enter teammate ${n}'s phone number in the format ${PHONE_FORMAT}.`;
      } else if (usedPhones.has(matePhone)) {
        errors[field("Phone")] = "This phone number is already used for another team member.";
      }
      if (matePhone) usedPhones.add(matePhone);

      if (mate.university.length < 2) {
        errors[field("University")] = `Please enter teammate ${n}'s university.`;
      } else if (mate.university.length > LIMITS.university) {
        errors[field("University")] = `University must be at most ${LIMITS.university} characters.`;
      }

      if (mate.program.length < 2) {
        errors[field("Program")] = `Please enter teammate ${n}'s study program and year.`;
      } else if (mate.program.length > LIMITS.program) {
        errors[field("Program")] =
          `Study program and year must be at most ${LIMITS.program} characters.`;
      }

      teammates.push({ ...mate, phone: matePhone ?? mate.phone });
    }
  }

  if (requireConsent && !consent) {
    errors.consent = "Please confirm that you agree to the use of your data for registration.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      fullName,
      phone: normalizedPhone ?? phone,
      university,
      program,
      teamName,
      teammates,
      consent: true,
    },
  };
}
