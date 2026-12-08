"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { setMode, useMode } from "@/lib/theme";
import { localeNames, localeShort, locales, type Locale } from "@/content/i18n";
import { sectionIds } from "@/content/site";

/** Sección en curso: al cambiar de idioma se vuelve al mismo punto del recorrido. */
function currentSection() {
  const line = window.innerHeight * 0.4;
  let found = "";
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) found = id;
  }
  return found;
}

function go(locale: Locale) {
  try {
    localStorage.setItem("ovk-lang", locale);
  } catch {}
  const section = window.scrollY > 40 ? currentSection() : "";
  window.location.assign(`/${locale}${section ? `#${section}` : ""}`);
}

/** Selector compacto para la cabecera: «ES ▾» con lista desplegable. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className={`lang-switch relative ${className}`} data-open={open || undefined}>
      <button
        type="button"
        className="control-chip micro"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t.ui.language}: ${localeNames[locale]}`}
        onClick={() => setOpen((value) => !value)}
      >
        <span>{localeShort[locale]}</span>
        <svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true" className="lang-caret">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>
      <ul id={listId} className="lang-list" hidden={!open}>
        {locales.map((l) => (
          <li key={l}>
            <a
              href={`/${l}`}
              lang={l}
              hrefLang={l}
              aria-current={l === locale ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                if (l !== locale) go(l);
                else setOpen(false);
              }}
            >
              <span className="micro lang-code">{localeShort[l]}</span>
              <span>{localeNames[l]}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lista en línea para el menú (móvil y escritorio). */
export function LanguageList({ className = "" }: { className?: string }) {
  const { locale, t } = useI18n();
  return (
    <nav aria-label={t.ui.language} className={className}>
      <ul className="flex flex-wrap gap-2">
        {locales.map((l) => (
          <li key={l}>
            <a
              href={`/${l}`}
              lang={l}
              hrefLang={l}
              aria-current={l === locale ? "true" : undefined}
              className="lang-pill"
              onClick={(event) => {
                event.preventDefault();
                if (l !== locale) go(l);
              }}
            >
              {localeNames[l]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Interruptor claro/oscuro: un horizonte cuyo hemisferio lleno gira. */
export function ModeToggle({ className = "", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const { t } = useI18n();
  const mode = useMode();
  const next = mode === "dark" ? "light" : "dark";
  const label = next === "dark" ? t.ui.dark : t.ui.light;
  return (
    <button
      type="button"
      className={`mode-toggle ${withLabel ? "has-label" : "control-chip"} ${className}`}
      aria-label={withLabel ? undefined : label}
      title={label}
      onClick={() => setMode(next)}
    >
      <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <g className="mode-half">
          <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
        </g>
      </svg>
      {withLabel && <span suppressHydrationWarning>{label}</span>}
    </button>
  );
}
