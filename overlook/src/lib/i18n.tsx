"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Dictionary, Locale } from "@/content/i18n";

type Value = { locale: Locale; dir: "ltr" | "rtl"; t: Dictionary };
const I18nContext = createContext<Value | null>(null);

/** El servidor entrega solo el diccionario del idioma activo: no se envían los cuatro. */
export function I18nProvider({ locale, t, children }: { locale: Locale; t: Dictionary; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, t, dir: locale === "ar" ? "rtl" : "ltr" }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n fuera de I18nProvider");
  return value;
}
