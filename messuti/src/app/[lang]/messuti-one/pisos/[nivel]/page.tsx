import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { explorerData } from "@/content/messuti-one";
import { FloorExplorer } from "@/showroom/FloorExplorer";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => explorerData().levels.map((l) => ({ lang, nivel: l.id })));

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/pisos/[nivel]">) {
  const { lang, nivel } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  const name = t.showroom.levels.names[nivel] ?? nivel;
  return pageMetadata(lang, `/messuti-one/pisos/${nivel}`, `${name} · MESSUTI ONE`, t.meta.showroomDescription);
}

export default async function LevelPage({ params }: PageProps<"/[lang]/messuti-one/pisos/[nivel]">) {
  const { lang, nivel } = await params;
  if (!hasLocale(lang)) notFound();
  const { levels, units, illustrative } = explorerData();
  if (!levels.some((l) => l.id === nivel)) notFound();
  const t = await getDictionary(lang);
  return (
    <Suspense>
      <FloorExplorer
        locale={lang}
        base={`/${lang}/messuti-one`}
        t={t.showroom}
        common={t.common}
        levels={levels}
        units={units}
        levelId={nivel}
        illustrative={illustrative}
        whatsapp={(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "")}
      />
    </Suspense>
  );
}
