"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import {
  FIELD_NAMES,
  LIMITS,
  MAX_TEAMMATES,
  PHONE_FORMAT,
  TEAMMATE_NUMBERS,
  teammateField,
  type FieldName,
  type TeammatePart,
} from "@/lib/validation";
import { updateTeam, type EditTeamState } from "../../actions";

const TEAMMATE_COUNTS = Array.from({ length: MAX_TEAMMATES + 1 }, (_, i) => i);

type Props = {
  id: string;
  /** Current values, keyed by the same field names as the registration form. */
  initialValues: Record<string, string>;
};

export default function EditTeamForm({ id, initialValues }: Props) {
  const [state, formAction, pending] = useActionState(updateTeam, {
    message: null,
    errors: {},
    values: initialValues,
  } satisfies EditTeamState);
  const { errors, values } = state;
  const alertRef = useRef<HTMLDivElement>(null);

  // After a failed save, move focus to the first field to fix (or to the message).
  useEffect(() => {
    const first = FIELD_NAMES.find((name) => errors[name]);
    if (first) document.getElementById(`field-${first}`)?.focus();
    else if (state.message) alertRef.current?.focus();
  }, [state, errors]);

  const teammateCount = Number(values.teammates ?? 0);

  function control(name: FieldName) {
    return {
      id: `field-${name}`,
      name,
      defaultValue: values[name] ?? "",
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
    } as const;
  }

  return (
    // noValidate: every problem is reported the same way, by the server check, next to its field.
    <form action={formAction} className="form" noValidate>
      <input type="hidden" name="id" value={id} />

      <div ref={alertRef} role="alert" tabIndex={-1} className="form-alert-region">
        {state.message && (
          <div className="form-alert">
            <p className="form-alert__title">{state.message}</p>
          </div>
        )}
      </div>

      <h2 className="card__title">Registered by</h2>
      <div className="form-grid">
        <Field name="fullName" label="Full name" error={errors.fullName}>
          <input {...control("fullName")} className="input" type="text" maxLength={LIMITS.fullName} required />
        </Field>
        <Field name="phone" label="Phone number" error={errors.phone}>
          <input
            {...control("phone")}
            className="input"
            type="tel"
            inputMode="tel"
            placeholder={PHONE_FORMAT}
            maxLength={LIMITS.phone}
            required
          />
        </Field>
        <Field name="university" label="University" error={errors.university}>
          <input {...control("university")} className="input" type="text" maxLength={LIMITS.university} required />
        </Field>
        <Field name="program" label="Study program and year" error={errors.program}>
          <input {...control("program")} className="input" type="text" maxLength={LIMITS.program} required />
        </Field>
      </div>

      <section className="form-section" aria-labelledby="team-title">
        <h3 id="team-title" className="form-section__title">
          Team
        </h3>

        <div className="form-grid">
          <Field name="teamName" label="Team name" error={errors.teamName}>
            <input {...control("teamName")} className="input" type="text" maxLength={LIMITS.teamName} required />
          </Field>

          <fieldset className="field" aria-describedby={errors.teammates ? "teammates-error" : undefined}>
            <legend className="field__label field__legend">Number of teammates</legend>
            <div className="segmented">
              {TEAMMATE_COUNTS.map((count) => (
                <label key={count} className="segmented__option">
                  <input
                    id={count === 0 ? "field-teammates" : `field-teammates-${count}`}
                    className="segmented__input"
                    type="radio"
                    name="teammates"
                    value={count}
                    defaultChecked={count === teammateCount}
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

        {/* Shown according to the number chosen above (CSS only). Hidden teammates are not saved,
            so lowering the number removes those people from the team. */}
        {TEAMMATE_NUMBERS.map((n) => {
          const field = (part: TeammatePart) => teammateField(n, part);
          const common = { className: "input", type: "text", autoComplete: "off", "aria-required": true } as const;
          return (
            <fieldset key={n} className={`teammate teammate--${n}`}>
              <legend className="teammate__title">Teammate {n}</legend>
              <div className="form-grid">
                <Field name={field("Name")} label="Full name" error={errors[field("Name")]}>
                  <input {...control(field("Name"))} {...common} maxLength={LIMITS.fullName} />
                </Field>
                <Field name={field("Phone")} label="Phone number" error={errors[field("Phone")]}>
                  <input
                    {...control(field("Phone"))}
                    {...common}
                    type="tel"
                    inputMode="tel"
                    placeholder={PHONE_FORMAT}
                    maxLength={LIMITS.phone}
                  />
                </Field>
                <Field name={field("University")} label="University" error={errors[field("University")]}>
                  <input {...control(field("University"))} {...common} maxLength={LIMITS.university} />
                </Field>
                <Field
                  name={field("Program")}
                  label="Study program and year"
                  error={errors[field("Program")]}
                >
                  <input {...control(field("Program"))} {...common} maxLength={LIMITS.program} />
                </Field>
              </div>
            </fieldset>
          );
        })}
      </section>

      <div className="form-actions">
        <button type="submit" className="button button--primary" aria-disabled={pending || undefined}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Link href="/admin" className="button button--secondary">
          Cancel
        </Link>
        <p className="sr-only" aria-live="polite">
          {pending ? "Saving the changes…" : ""}
        </p>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  error,
  children,
}: {
  name: FieldName;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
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
