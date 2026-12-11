import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { ShowroomChrome } from "@/showroom/ShowroomChrome";
import { WipeProvider } from "@/showroom/Wipe";
import { showroomMenu } from "@/showroom/menu";
import { whatsappHref } from "@/showroom/server";
import "@/showroom/showroom.css";

export default async function ShowroomLayout({ children, params }: LayoutProps<"/[lang]/messuti-one">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const wa = whatsappHref("MESSUTI ONE");
  return (
    <WipeProvider>
      <ShowroomChrome locale={lang} t={t} menu={showroomMenu(lang, t)} />
      <main id="contenido" className="sr-main">
        {children}
      </main>
      {/* WhatsApp flotante (V2/V3): solo existe cuando se configura el número oficial */}
      {wa && (
        <a className="sr-wa" href={wa} target="_blank" rel="noopener noreferrer" aria-label={t.showroom.unit.actions.whatsapp}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
          </svg>
        </a>
      )}
    </WipeProvider>
  );
}
