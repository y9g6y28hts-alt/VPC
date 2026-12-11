import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { catalog } from "@/content/messuti-one";
import { levelSummaries } from "@/showroom/server";
import { BuildingExplorer } from "@/showroom/building/BuildingExplorer";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/edificio">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/edificio", `${t.showroom.building.title} · MESSUTI ONE`, t.showroom.building.hint);
}

export default async function BuildingPage({ params }: PageProps<"/[lang]/messuti-one/edificio">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return <BuildingExplorer base={`/${lang}/messuti-one`} levels={levelSummaries(t.showroom)} t={t.showroom} demo={catalog().mode === "demo"} />;
}
