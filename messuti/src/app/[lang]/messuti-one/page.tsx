import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { explorerData } from "@/content/messuti-one";
import { HeroStory } from "@/showroom/HeroStory";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one", t.meta.showroomTitle, t.meta.showroomDescription);
}

export default async function ShowroomHome({ params }: PageProps<"/[lang]/messuti-one">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { levels } = explorerData();
  const cut = levels.find((l) => l.zone === "typical") ?? levels[0]!;
  return <HeroStory base={`/${lang}/messuti-one`} t={t.showroom} common={t.common} cutLevel={cut} eyebrow={t.showroom.heroEyebrow} />;
}
