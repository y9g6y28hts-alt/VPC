import { z } from "zod";

export const interests = ["messuti-one", "inversion", "general"] as const;
export type Interest = (typeof interests)[number];

export const leadSchema = z.object({
  name: z.string().trim().min(2, "name").max(120, "name"),
  email: z.string().trim().toLowerCase().max(200, "email").pipe(z.email("email")),
  phone: z
    .string()
    .trim()
    .max(40, "phone")
    .regex(/^[+()\d\s.-]*$/, "phone")
    .refine((v) => v === "" || v.replace(/\D/g, "").length >= 6, "phone"),
  interest: z.enum(interests),
  message: z.string().trim().min(10, "message").max(4000, "message"),
  consent: z.literal("on", { error: "consent" }),
  locale: z.enum(["es", "en", "pt"]),
  /** Unidad o sección desde la que se consultó (contexto, no dato personal). */
  context: z.string().trim().max(120).default(""),
  path: z.string().trim().max(300).default(""),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type LeadField = "name" | "email" | "phone" | "message" | "consent";

export type LeadResult =
  | { ok: true }
  | { ok: false; reason: "validation"; fields: LeadField[] }
  | { ok: false; reason: "rate" | "unavailable" | "generic" };

/** Tiempo mínimo entre que se muestra el formulario y se envía (antispam). */
export const MIN_FILL_MS = 2500;
