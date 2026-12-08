import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Overlook — Growth & Brand Firm",
  robots: { index: false },
  alternates: { canonical: "/es" },
};

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, background: "#f3f2ee" }}>{children}</body>
    </html>
  );
}
