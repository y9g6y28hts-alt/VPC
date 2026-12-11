import { notFound } from "next/navigation";
import { RenderLab } from "@/showroom/lab/RenderLab";

/**
 * Laboratorio de render (solo desarrollo): genera las vistas fijas del modelo conceptual
 * y permite revisar escenas aisladas. En producción no existe salvo RENDER_LAB=1.
 */
export const dynamic = "force-dynamic";

export default function RenderLabPage() {
  if (process.env.NODE_ENV === "production" && process.env.RENDER_LAB !== "1") notFound();
  return <RenderLab />;
}
