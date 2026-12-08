"use client";

import { useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useGsap } from "@/lib/hooks";
import { revealLines, riseIn } from "@/lib/reveal";
import { cases, whatsappHref, type CaseMedia, type CaseStudy } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Cta, TextLink } from "@/components/ui/Cta";
import { ContourField } from "@/components/art/ContourField";

function Media({ media, priority = false }: { media: CaseMedia; priority?: boolean }) {
  if (media.type === "video") {
    return (
      <video
        className="h-full w-full object-cover"
        src={media.src}
        poster={media.poster}
        aria-label={media.alt}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="h-full w-full object-cover"
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/** Lámina técnica de un caso. Sin datos, se muestra como lámina en preparación. */
function CaseSheet({ study, number }: { study?: CaseStudy; number: number }) {
  const { t } = useI18n();
  const c = t.cases;
  const empty = !study;
  const parts = [study?.challenge, study?.solution, study?.result];
  const code = `C-${String(number).padStart(2, "0")}`;
  return (
    <article className="case-sheet relative" aria-label={study ? `${study.client} — ${study.industry}` : c.empty}>
      <span data-frame="t" className="case-edge left-0 right-0 top-0 h-px origin-left" />
      <span data-frame="b" className="case-edge bottom-0 left-0 right-0 h-px origin-right" />
      <span data-frame="l" className="case-edge bottom-0 left-0 top-0 w-px origin-top" />
      <span data-frame="r" className="case-edge bottom-0 right-0 top-0 w-px origin-bottom" />
      {["left-0 top-0", "right-0 top-0", "bottom-0 left-0", "bottom-0 right-0"].map((pos) => (
        <span key={pos} className={`cross absolute ${pos} m-[-5px] text-paper`} aria-hidden="true" />
      ))}

      <div className="grid gap-px lg:grid-cols-[1fr_minmax(280px,340px)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-carbon md:aspect-[16/9]">
          {study ? (
            <Media media={study.cover} priority={number === 1} />
          ) : (
            <>
              <ContourField className="case-contours absolute inset-0 h-full w-full text-steel/35" cx={760} cy={420} count={20} step={24} seed={2.4} />
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <p className="micro text-steel">
                    {code} · {c.archive}
                  </p>
                  <p className="case-soon mt-4">{c.soon}</p>
                </div>
              </div>
            </>
          )}
        </div>

        <dl className="case-cartouche micro grid grid-cols-2 content-start border-t border-paper/15 lg:grid-cols-1 lg:border-s lg:border-t-0">
          {[
            [c.sheet, code],
            [c.client, study?.client],
            [c.industry, study?.industry],
            [c.year, study?.year],
            [c.status, empty ? c.preparing : c.published],
          ].map(([term, value]) => (
            <div key={term} className="border-b border-paper/15 px-5 py-4">
              <dt className="text-steel">{term}</dt>
              <dd className={`mt-2 text-[12px] ${value ? "text-paper" : "text-steel/60"}`}>{value ?? "—"}</dd>
            </div>
          ))}
          {study?.link && (
            <div className="px-5 py-4">
              <TextLink href={study.link.href} external className="text-[14px] normal-case tracking-normal">
                {study.link.label}
              </TextLink>
            </div>
          )}
        </dl>
      </div>

      <div className="grid border-t border-paper/15 md:grid-cols-3">
        {c.parts.map((part, i) => (
          <div key={part} className={`p-5 md:p-7 ${i > 0 ? "border-t border-paper/15 md:border-s md:border-t-0" : ""}`}>
            <p className="micro text-steel">
              {String(i + 1).padStart(2, "0")} — {part}
            </p>
            <p className={`t-lead mt-4 ${parts[i] ? "" : "text-steel/50"}`}>{parts[i] ?? "—"}</p>
          </div>
        ))}
      </div>

      {study?.gallery && study.gallery.length > 0 && (
        <div className="flex snap-x gap-px overflow-x-auto border-t border-paper/15" data-lenis-prevent>
          {study.gallery.map((media, i) => (
            <div key={i} className="aspect-[4/3] w-[80%] shrink-0 snap-start md:w-[42%]">
              <Media media={media} />
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

export function Cases() {
  const { t } = useI18n();
  const casesIntro = t.cases;
  const root = useRef<HTMLElement>(null);

  useGsap(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      revealLines(el.querySelector("[data-title]")!);
      riseIn(el.querySelectorAll("[data-intro] > *"), el.querySelector("[data-intro]")!, { stagger: 0.1 });
      el.querySelectorAll<HTMLElement>(".case-sheet").forEach((sheet) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: sheet, start: "top 80%", once: true } });
        tl.from(sheet.querySelectorAll('[data-frame="t"], [data-frame="b"]'), { scaleX: 0, duration: 1.4, ease: "expo.inOut" }, 0)
          .from(sheet.querySelectorAll('[data-frame="l"], [data-frame="r"]'), { scaleY: 0, duration: 1.4, ease: "expo.inOut" }, 0.1)
          .from(sheet.querySelectorAll(".cross"), { scale: 0, rotate: 90, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.6)
          .from(sheet.querySelectorAll(".case-cartouche > div, .grid > div > p"), { opacity: 0, y: 16, duration: 0.9, ease: "expo.out", stagger: 0.04 }, 0.7);
        const contours = sheet.querySelector(".case-contours");
        if (contours) {
          gsap.fromTo(contours, { scale: 1.12, yPercent: 4 }, { scale: 1, yPercent: -4, ease: "none", scrollTrigger: { trigger: sheet, start: "top bottom", end: "bottom top", scrub: true } });
        }
      });
    });
    return () => mm.revert();
  }, root);

  return (
    <section ref={root} id="casos" data-theme="dark" aria-labelledby="casos-title" className="relative bg-ink text-paper">
      <div className="frame py-[var(--section-space)]">
        <div className="grid-12 gap-y-8">
          <Eyebrow index="06" label={t.nav.casos} className="col-span-4 text-steel md:col-span-8 lg:col-span-12" />
          <h2 id="casos-title" data-title className="t-display col-span-4 md:col-span-8 lg:col-span-8">
            {casesIntro.title}
          </h2>
          <div data-intro className="col-span-4 flex flex-col gap-8 self-end md:col-span-6 lg:col-span-4">
            <p className="t-lead text-steel">{casesIntro.body}</p>
          </div>
        </div>

        <div className="mt-[clamp(56px,8vw,120px)] grid gap-[clamp(48px,6vw,96px)]">
          {cases.length > 0 ? (
            cases.map((study, i) => <CaseSheet key={study.slug} study={study} number={i + 1} />)
          ) : (
            <CaseSheet number={1} />
          )}
        </div>

        {cases.length === 0 && (
          <div className="mt-10 flex flex-col items-start justify-between gap-6 border-t border-paper/15 pt-8 md:flex-row md:items-center">
            <p className="micro max-w-[52ch] text-steel">{casesIntro.note}</p>
            <Cta href={whatsappHref(t.contact.greeting)} external tone="paper">
              {t.hero.primaryCta}
            </Cta>
          </div>
        )}
      </div>
    </section>
  );
}
