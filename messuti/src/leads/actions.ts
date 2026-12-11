"use server";

import { headers } from "next/headers";
import { leadSchema, MIN_FILL_MS, type LeadField, type LeadResult } from "./schema";
import { allow } from "./rate-limit";
import { ipFingerprint, storeLead } from "./store";

export async function submitLead(_prev: LeadResult | null, form: FormData): Promise<LeadResult> {
  // Antispam: campo trampa y tiempo mínimo de llenado. Al bot se le responde "ok" sin guardar nada.
  if (String(form.get("website") ?? "") !== "") return { ok: true };
  const startedAt = Number(form.get("startedAt"));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) return { ok: true };

  const parsed = leadSchema.safeParse({
    name: form.get("name") ?? "",
    email: form.get("email") ?? "",
    phone: form.get("phone") ?? "",
    interest: form.get("interest") ?? "",
    message: form.get("message") ?? "",
    consent: form.get("consent") ?? "",
    locale: form.get("locale") ?? "",
    context: form.get("context") ?? "",
    path: form.get("path") ?? "",
  });
  if (!parsed.success) {
    const known: LeadField[] = ["name", "email", "phone", "message", "consent"];
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))].filter((f): f is LeadField =>
      (known as string[]).includes(f),
    );
    return fields.length ? { ok: false, reason: "validation", fields } : { ok: false, reason: "generic" };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const ipHash = ipFingerprint(ip);
  if (!allow(ipHash)) return { ok: false, reason: "rate" };

  const outcome = await storeLead(parsed.data, ipHash);
  if (outcome === "stored") return { ok: true };
  return { ok: false, reason: outcome === "unavailable" ? "unavailable" : "generic" };
}
