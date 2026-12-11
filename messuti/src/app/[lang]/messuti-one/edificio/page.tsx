import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { explorerData } from "@/content/messuti-one";
import { BuildingExplorer } from "@/showroom/BuildingExplorer";
import type { Zone } from "@/showroom/scene/BuildingScene";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/edificio">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/edificio", `${t.showroom.building.title} · MESSUTI ONE`, t.meta.showroomDescription);
}

export default async function BuildingPage({ params }: PageProps<"/[lang]/messuti-one/edificio">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { levels } = explorerData();
  const pick = (zone: Zone) => levels.find((l) => l.zone === zone)?.id ?? levels[0]!.id;
  return <BuildingExplorer base={`/${lang}/messuti-one`} t={t.showroom} zoneLevel={{ base: pick("base"), typical: pick("typical"), crown: pick("crown") }} />;
}
