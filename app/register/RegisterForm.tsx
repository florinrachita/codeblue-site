"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { consentText } from "@/lib/data";
import {
  FIELD_NAMES,
  HONEYPOT_FIELD,
  LIMITS,
  MAX_TEAMMATES,
  PHONE_FORMAT,
  TEAMMATE_NUMBERS,
  TEAMMATE_PARTS,
  parseTeammateCount,
  teammateField,
  validateRegistration,
  type FieldErrors,
  type FieldName,
  type TeammatePart,
} from "@/lib/validation";

export type InitialStatus = "idle" | "success" | "error";
type Status = InitialStatus | "submitting";

const NO_JS_ERROR =
  "Some fields were missing or invalid. Please check your details and submit the form again.";

/** Shown inside the empty "Study program and year" boxes. */
const PROGRAM_EXAMPLE = "e.g. Medicine, year 2";

const TEAMMATE_COUNTS = Array.from({ length: MAX_TEAMMATES + 1 }, (_, i) => i);

export default function RegisterForm({ initialStatus }: { initialStatus: InitialStatus }) {
  const [status, setStatus] = useState<Status>(initialStatus);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string | null>(
    initialStatus === "error" ? NO_JS_ERROR : null,
  );
  const [firstName, setFirstName] = useState("");
  const [registeredTeammates, setRegisteredTeammates] = useState(0);
  // Until JavaScript runs, the browser's built-in validation is the fallback.
  const [enhanced, setEnhanced] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<"success" | FieldName | "alert" | null>(null);

  useEffect(() => setEnhanced(true), []);

  // Move focus after the DOM has updated, so screen reader and keyboard users land on the result.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;

    if (target === "success") {
      successRef.current?.focus();
    } else if (target === "alert") {
      alertRef.current?.focus();
    } else {
      document.getElementById(`field-${target}`)?.focus();
    }
  }, [status, errors]);

  /**
   * Field errors are shown under each field and focus moves to the first one; there is no
   * summary at the top. `text` is shown only for problems that belong to no field (e.g. the
   * server could not be reached).
   */
  function showErrors(fieldErrors: FieldErrors, text: string) {
    const firstInvalid = FIELD_NAMES.find((name) => fieldErrors[name]);
    pendingFocus.current = firstInvalid ?? "alert";
    setErrors(fieldErrors);
    setMessage(firstInvalid ? null : text);
    setStatus("error");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;

    const form = e.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, unknown> = Object.fromEntries(formData.entries());
    payload.consent = formData.get("consent") === "on";

    // Instant feedback in the browser; the server validates again.
    const check = validateRegistration(payload);
    if (!check.ok) {
      showErrors(check.errors, "Please fix the highlighted fields.");
      return;
    }

    setStatus("submitting");
    setMessage(null);
    setErrors({});

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body: { ok?: boolean; message?: string; errors?: FieldErrors } | null = await response
        .json()
        .catch(() => null);

      if (response.ok && body?.ok) {
        setFirstName(check.data.fullName.split(/\s+/)[0] ?? "");
        setRegisteredTeammates(check.data.teammates.length);
        form.reset();
        pendingFocus.current = "success";
        setStatus("success");
        return;
      }

      showErrors(body?.errors ?? {}, body?.message ?? "Something went wrong. Please try again.");
    } catch {
      showErrors({}, "We could not reach the server. Check your connection and try again.");
    }
  }

  /** Typing in a field clears its error; fewer teammates drops errors of the hidden ones. */
  function handleInput(target: HTMLInputElement) {
    const { name } = target;
    if (name === "teammates") {
      const count = parseTeammateCount(target.value) ?? 0;
      const hidden = TEAMMATE_NUMBERS.filter((n) => n > count).flatMap((n) =>
        TEAMMATE_PARTS.map((part) => teammateField(n, part)),
      );
      clearErrors(["teammates", ...hidden]);
    } else {
      clearErrors([name as FieldName]);
    }
  }

  function clearErrors(names: FieldName[]) {
    if (!names.some((name) => name in errors)) return;
    setErrors((current) => {
      const next = { ...current };
      for (const name of names) delete next[name];
      return next;
    });
  }

  if (status === "success") {
    return (
      <div className="form-success">
        <p className="label label--green">STATUS // RECEIVED</p>
        <h2 ref={successRef} tabIndex={-1} className="form-success__title">
          Registration received
        </h2>
        <p className="form-success__text">
          Thank you{firstName ? `, ${firstName}` : ""}.{" "}
          {registeredTeammates > 0
            ? `Your registration and the details of your ${registeredTeammates === 1 ? "teammate were" : `${registeredTeammates} teammates were`} submitted successfully.`
            : "Your registration was submitted successfully."}
        </p>
      </div>
    );
  }

  /** Props shared by every input: id, name, and the ARIA wiring for errors. */
  function control(name: FieldName) {
    return {
      id: `field-${name}`,
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    } as const;
  }

  const submitting = status === "submitting";

  return (
    <form
      ref={formRef}
      className="form"
      action="/api/register"
      method="post"
      noValidate={enhanced}
      onSubmit={handleSubmit}
      onInput={(e) => handleInput(e.target as HTMLInputElement)}
    >
      <h2 className="card__title">Participant details</h2>

      <div ref={alertRef} role="alert" tabIndex={-1} className="form-alert-region">
        {message && (
          <div className="form-alert">
            <p className="form-alert__title">{message}</p>
          </div>
        )}
      </div>

      <div className="form-grid">
        <Field name="fullName" label="Full name" error={errors.fullName}>
          <input
            {...control("fullName")}
            className="input"
            type="text"
            autoComplete="name"
            maxLength={LIMITS.fullName}
            required
          />
        </Field>

        <Field name="phone" label="Phone number" error={errors.phone}>
          <input
            {...control("phone")}
            className="input"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={PHONE_FORMAT}
            maxLength={LIMITS.phone}
            required
          />
        </Field>

        <Field name="university" label="University" error={errors.university}>
          <input
            {...control("university")}
            className="input"
            type="text"
            autoComplete="organization"
            maxLength={LIMITS.university}
            required
          />
        </Field>

        <Field name="program" label="Study program and year" error={errors.program}>
          <input
            {...control("program")}
            className="input"
            type="text"
            placeholder={PROGRAM_EXAMPLE}
            maxLength={LIMITS.program}
            required
          />
        </Field>
      </div>

      <section className="form-section" aria-labelledby="team-title">
        <h3 id="team-title" className="form-section__title">
          Team
        </h3>

        <div className="form-grid">
          <Field name="teamName" label="Team name" error={errors.teamName}>
            <input
              {...control("teamName")}
              className="input"
              type="text"
              maxLength={LIMITS.teamName}
              required
            />
          </Field>

          <fieldset
            className="field"
            aria-describedby={errors.teammates ? "teammates-error" : undefined}
          >
            <legend className="field__label field__legend">Number of teammates</legend>
            <div className="segmented">
              {TEAMMATE_COUNTS.map((count) => (
                <label key={count} className="segmented__option">
                  <input
                    // The first option gets focus when the number of teammates is invalid.
                    id={count === 0 ? "field-teammates" : `field-teammates-${count}`}
                    className="segmented__input"
                    type="radio"
                    name="teammates"
                    value={count}
                    defaultChecked={count === 0}
                    aria-invalid={errors.teammates ? true : undefined}
                  />
                  <span className="segmented__label">{count}</span>
                </label>
              ))}
            </div>
            {errors.teammates && (
              <p id="teammates-error" className="field__error">
                {errors.teammates}
              </p>
            )}
          </fieldset>
        </div>

        {/* Shown according to the number of teammates chosen above (CSS in globals.css, no
            JavaScript needed). Fields of hidden teammates are ignored when the form is checked. */}
        {TEAMMATE_NUMBERS.map((n) => {
          const field = (part: TeammatePart) => teammateField(n, part);
          // Not `required`: a hidden required field would block submitting without JavaScript.
          // The form and the server check these fields for every teammate that is shown.
          const common = { className: "input", type: "text", "aria-required": true } as const;
          return (
            <fieldset key={n} className={`teammate teammate--${n}`}>
              <legend className="teammate__title">Teammate {n}</legend>
              <div className="form-grid">
                <Field name={field("Name")} label="Full name" error={errors[field("Name")]}>
                  <input
                    {...control(field("Name"))}
                    {...common}
                    autoComplete="off"
                    maxLength={LIMITS.fullName}
                  />
                </Field>
                <Field
                  name={field("Phone")}
                  label="Phone number"
                  error={errors[field("Phone")]}
                >
                  <input
                    {...control(field("Phone"))}
                    {...common}
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    placeholder={PHONE_FORMAT}
                    maxLength={LIMITS.phone}
                  />
                </Field>
                <Field
                  name={field("University")}
                  label="University"
                  error={errors[field("University")]}
                >
                  <input
                    {...control(field("University"))}
                    {...common}
                    autoComplete="off"
                    maxLength={LIMITS.university}
                  />
                </Field>
                <Field
                  name={field("Program")}
                  label="Study program and year"
                  error={errors[field("Program")]}
                >
                  <input
                    {...control(field("Program"))}
                    {...common}
                    autoComplete="off"
                    placeholder={PROGRAM_EXAMPLE}
                    maxLength={LIMITS.program}
                  />
                </Field>
              </div>
            </fieldset>
          );
        })}
      </section>

      <div className="form-grid form-consent">
        <div className="field field--full">
          <label className="checkbox" htmlFor="field-consent">
            <input {...control("consent")} type="checkbox" required />
            <span>{consentText}</span>
          </label>
          {errors.consent && (
            <p id="consent-error" className="field__error">
              {errors.consent}
            </p>
          )}
        </div>

        {/* Honeypot: hidden from people and assistive tech; bots tend to fill it in. */}
        <div className="hp" aria-hidden="true">
          <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
          <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="button button--primary"
          aria-disabled={submitting || undefined}
        >
          {submitting ? "Submitting…" : "Submit registration"}
        </button>
        <p className="sr-only" aria-live="polite">
          {submitting ? "Sending your registration…" : ""}
        </p>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  full = false,
  error,
  children,
}: {
  name: FieldName;
  label: string;
  full?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={`field${full ? " field--full" : ""}`}>
      <label className="field__label" htmlFor={`field-${name}`}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
