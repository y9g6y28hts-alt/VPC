import "server-only";
import { createHash } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { LeadInput } from "./schema";

export type StoreOutcome = "stored" | "unavailable" | "failed";

/** Huella de la IP (no se guarda la IP en claro: minimización de datos). */
export const ipFingerprint = (ip: string) =>
  createHash("sha256").update(`${process.env.LEAD_IP_SALT ?? "messuti"}:${ip}`).digest("hex").slice(0, 32);

export async function storeLead(lead: LeadInput, ipHash: string): Promise<StoreOutcome> {
  const row = {
    name: lead.name,
    email: lead.email,
    phone: lead.phone || null,
    interest: lead.interest,
    message: lead.message,
    locale: lead.locale,
    context: lead.context || null,
    path: lead.path || null,
    ip_hash: ipHash,
  };

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    try {
      const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/leads`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(row),
        cache: "no-store",
      });
      if (!res.ok) {
        console.error("[leads] Supabase respondió", res.status);
        return "failed";
      }
      return "stored";
    } catch (error) {
      console.error("[leads] Error de red con Supabase", error);
      return "failed";
    }
  }

  // Sin base configurada: en desarrollo se guarda en un archivo local; en producción no se simula el envío.
  if (process.env.NODE_ENV !== "production") {
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "leads.jsonl"), `${JSON.stringify({ ...row, created_at: new Date().toISOString() })}\n`);
    return "stored";
  }
  return "unavailable";
}
