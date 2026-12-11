import Link from "next/link";

export default function NotFound() {
  return (
    <main id="contenido" style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center" }}>
      <div style={{ display: "grid", gap: "1.5rem", justifyItems: "center" }}>
        <p className="eyebrow">404</p>
        <h1 className="display h2">MESSUTI</h1>
        <Link href="/" className="btn btn--ghost">←</Link>
      </div>
    </main>
  );
}
