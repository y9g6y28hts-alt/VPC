import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { pageMetadata } from "@/lib-site";
import { mapData } from "@/showroom/map/geo";
import { LocationMap } from "@/showroom/map/LocationMap";

export async function generateMetadata({ params }: PageProps<"/[lang]/messuti-one/ubicacion">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return pageMetadata(lang, "/messuti-one/ubicacion", `${t.showroom.location.eyebrow} · MESSUTI ONE`, t.showroom.location.lead);
}

export default async function LocationPage({ params }: PageProps<"/[lang]/messuti-one/ubicacion">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const l = t.showroom.location;
  const data = mapData();
  const fmt = new Intl.NumberFormat(lang);
  return (
    <section className="location" aria-labelledby="loc-title">
      <LocationMap data={data} t={l} />
      <aside className="location__panel">
        <p className="eyebrow">{l.eyebrow}</p>
        <h1 id="loc-title" className="display">
          {l.title}
        </h1>
        <p className="location__city">{l.city}</p>
        <p className="location__lead">{l.lead}</p>
        <div className="location__note">
          <span className="seal" data-tone="dark">
            <span className="seal__dot" aria-hidden="true" />
            {t.common.pending}
          </span>
          <p>{l.addressPending}</p>
        </div>
        <div className="location__dist">
          <p className="eyebrow">{l.distances}</p>
          <ul>
            {data.distances.map((d) => (
              <li key={d.name}>
                <span>{d.name}</span>
                <strong>
                  {fmt.format(d.km)} {l.km}
                </strong>
              </li>
            ))}
          </ul>
        </div>
        <p className="location__poi">{l.poiPending}</p>
      </aside>
    </section>
  );
}
