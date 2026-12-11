import "server-only";

/**
 * Límite por IP en memoria (ventana deslizante).
 * En serverless cada instancia tiene su propia memoria: protege contra ráfagas,
 * no es un límite global. En producción se complementa con el límite de la base
 * (ver supabase/migrations) o un almacén compartido.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const hits = new Map<string, number[]>();

export function allow(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_HITS) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return true;
}
