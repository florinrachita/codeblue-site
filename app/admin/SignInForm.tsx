"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "./actions";

const initialState: SignInState = { message: null, email: "" };

export default function SignInForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="form admin-signin">
      <div role="alert" className="form-alert-region">
        {state.message && (
          <div className="form-alert">
            <p className="form-alert__title">{state.message}</p>
          </div>
        )}
      </div>

      <div className="form-grid">
        <div className="field">
          <label className="field__label" htmlFor="admin-email">
            Email
          </label>
          <input
            id="admin-email"
            className="input"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={state.email}
            required
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="admin-password">
            Password
          </label>
          <input
            id="admin-password"
            className="input"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="button button--primary" aria-disabled={pending || undefined}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
        <p className="sr-only" aria-live="polite">
          {pending ? "Signing in…" : ""}
        </p>
      </div>
    </form>
  );
}
