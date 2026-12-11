"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { submitLead } from "./actions";
import { interests, type Interest, type LeadField, type LeadResult } from "./schema";

interface Props {
  locale: Locale;
  t: Dictionary["form"];
  defaultInterest?: Interest;
  /** Contexto de la consulta, p. ej. "MESSUTI ONE · Unidad A (esquema ilustrativo)". */
  context?: string;
  id?: string;
}

export function LeadForm({ locale, t, defaultInterest = "general", context = "", id = "consulta" }: Props) {
  const [state, action, pending] = useActionState<LeadResult | null, FormData>(submitLead, null);
  const [startedAt, setStartedAt] = useState(0);
  const pathname = usePathname();
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => setStartedAt(Date.now()), []);
  useEffect(() => {
    if (state) statusRef.current?.focus();
  }, [state]);

  const invalid = (f: LeadField) => state?.ok === false && state.reason === "validation" && state.fields.includes(f);
  const err = (f: LeadField) => (invalid(f) ? `${id}-${f}-error` : undefined);

  if (state?.ok) {
    return (
      <div ref={statusRef} tabIndex={-1} className="form-status" data-tone="ok" role="status">
        {t.success}
      </div>
    );
  }

  const generalError =
    state?.ok === false && state.reason !== "validation"
      ? state.reason === "rate"
        ? t.errors.rate
        : state.reason === "unavailable"
          ? t.errors.unavailable
          : t.errors.generic
      : null;

  return (
    <form
      className="lead-form"
      noValidate
      aria-describedby={generalError ? `${id}-status` : undefined}
      // Envío propio: con la acción en el atributo, React vacía el formulario al terminar
      // y quien recibe "no disponible" o un error perdería lo que escribió.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="context" value={context} />
      <input type="hidden" name="path" value={pathname ?? ""} />
      <input type="hidden" name="startedAt" value={startedAt} />
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {context ? (
        <p className="lead-form__context">
          <span className="eyebrow">{t.context}</span> {context}
        </p>
      ) : null}

      <div className="lead-form__grid">
        <div className="field" data-invalid={invalid("name")}>
          <label htmlFor={`${id}-name`}>{t.name}</label>
          <input id={`${id}-name`} name="name" autoComplete="name" required maxLength={120} aria-invalid={invalid("name")} aria-describedby={err("name")} />
          {invalid("name") && <span className="error" id={err("name")}>{t.errors.name}</span>}
        </div>
        <div className="field" data-invalid={invalid("email")}>
          <label htmlFor={`${id}-email`}>{t.email}</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={200} aria-invalid={invalid("email")} aria-describedby={err("email")} />
          {invalid("email") && <span className="error" id={err("email")}>{t.errors.email}</span>}
        </div>
        <div className="field" data-invalid={invalid("phone")}>
          <label htmlFor={`${id}-phone`}>{t.phone}</label>
          <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={40} aria-invalid={invalid("phone")} aria-describedby={err("phone")} />
          {invalid("phone") && <span className="error" id={err("phone")}>{t.errors.phone}</span>}
        </div>
        <div className="field">
          <label htmlFor={`${id}-interest`}>{t.interest}</label>
          <select id={`${id}-interest`} name="interest" defaultValue={defaultInterest}>
            {interests.map((i) => (
              <option key={i} value={i}>
                {t.interests[i]}
              </option>
            ))}
          </select>
        </div>
        <div className="field lead-form__full" data-invalid={invalid("message")}>
          <label htmlFor={`${id}-message`}>{t.message}</label>
          <textarea id={`${id}-message`} name="message" required minLength={10} maxLength={4000} aria-invalid={invalid("message")} aria-describedby={err("message")} />
          {invalid("message") && <span className="error" id={err("message")}>{t.errors.message}</span>}
        </div>
      </div>

      <label className="check">
        <input type="checkbox" name="consent" required aria-invalid={invalid("consent")} aria-describedby={err("consent")} />
        <span>
          {t.consent}
          {invalid("consent") && (
            <span className="error" id={err("consent")} style={{ display: "block", color: "var(--danger)" }}>
              {t.errors.consent}
            </span>
          )}
        </span>
      </label>

      {generalError && (
        <div ref={statusRef} tabIndex={-1} id={`${id}-status`} className="form-status" data-tone="error" role="alert">
          {generalError}
        </div>
      )}

      <div>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? t.sending : t.submit} <span className="arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
