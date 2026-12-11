import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { ShowroomChrome } from "@/showroom/ShowroomChrome";
import { WipeProvider } from "@/showroom/Wipe";
import { showroomMenu } from "@/showroom/menu";
import "@/showroom/showroom.css";

export default async function ShowroomLayout({ children, params }: LayoutProps<"/[lang]/messuti-one">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  return (
    <WipeProvider>
      <ShowroomChrome locale={lang} t={t} menu={showroomMenu(lang, t)} />
      <main id="contenido" className="sr-main">
        {children}
      </main>
    </WipeProvider>
  );
}
