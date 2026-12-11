"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/types";
import { Arrow, Seal } from "../ui/bits";
import { useEngine, useReducedMotion } from "../ui/useEngine";
import { Intro } from "./Intro";
import { ROOMS, T as TL, flashOpacity, panelOpacity, roomFade, roomSpan, seg } from "./timeline";

type T = Dictionary["showroom"];
type StoryCtl = InstanceType<typeof import("../engine")["StoryController"]>;

interface Props {
  base: string;
  t: T;
  pending: string;
}

/** Portada de MESSUTI ONE (V1): introducción, torre al atardecer y relato con scroll hasta los ambientes. */
export function ShowroomHome({ base, t, pending }: Props) {
  const reduced = useReducedMotion();
  const [static_, setStatic] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ctl = useRef<StoryCtl | null>(null);
  const h = t.home;

  const status = useEngine(
    canvas,
    (engine, stage) => {
      const c = new engine.StoryController(stage);
      ctl.current = c;
      stage.setController(c);
      return () => {
        c.dispose();
        ctl.current = null;
      };
    },
    { enabled: !reduced },
  );

  useEffect(() => setStatic(reduced || status === "error"), [reduced, status]);

  // Scroll → progreso del relato → cámara y capas de texto (sin re-render de React)
  useEffect(() => {
    if (static_) return;
    const el = root.current;
    if (!el) return;
    let raf = 0;
    const layers = {
      flash: el.querySelector<HTMLElement>(".story__flash"),
      fade: el.querySelector<HTMLElement>(".story__fade"),
      shade: el.querySelector<HTMLElement>(".story__shade"),
      panels: [...el.querySelectorAll<HTMLElement>("[data-span]")],
      bar: el.querySelector<HTMLElement>(".story__bar i"),
      chapters: [...el.querySelectorAll<HTMLElement>("[data-chapter]")],
      hint: el.querySelector<HTMLElement>(".story__hint"),
    };
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      ctl.current?.setProgress(p);
      if (layers.flash) layers.flash.style.opacity = String(flashOpacity(p));
      if (layers.fade) layers.fade.style.opacity = String(roomFade(p));
      const phase = p < TL.switchAt ? "tower" : p < TL.descent[1] ? "studio" : "interior";
      if (layers.shade) layers.shade.dataset.phase = phase;
      document.documentElement.dataset.srTone = phase === "studio" || flashOpacity(p) > 0.5 ? "light" : "dark";
      if (layers.hint) layers.hint.style.opacity = String(1 - seg(p, [0.005, 0.03]));
      for (const node of layers.panels) {
        const [a, b] = node.dataset.span!.split(",").map(Number) as [number, number];
        const o = node.dataset.hold === "start" && p <= a ? 1 : node.dataset.hold === "end" && p >= b ? 1 : panelOpacity(p, [a, b], Number(node.dataset.edge ?? 0.2));
        node.style.opacity = String(o);
        node.style.transform = `translate3d(0, ${(1 - o) * 18}px, 0)`;
        node.style.visibility = o < 0.01 ? "hidden" : "visible";
        node.toggleAttribute("inert", o < 0.5);
      }
      if (layers.bar) layers.bar.style.transform = `scaleY(${p})`;
      const ch = p < TL.switchAt ? 0 : p < TL.descent[0] ? 1 : p < TL.end[0] ? 2 : 3;
      layers.chapters.forEach((c, i) => c.toggleAttribute("data-active", i === ch));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      delete document.documentElement.dataset.srTone;
    };
  }, [static_, status]);

  const facts = (
    <dl className="hero-facts">
      {h.facts.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd data-pending={f.value === null || undefined}>{f.value ?? pending}</dd>
        </div>
      ))}
    </dl>
  );

  const heroText = (
    <>
      <p className="eyebrow">{h.eyebrow}</p>
      <h1 className="display story__title">
        <span className="story__title-a">MESSUTI</span>
        <span className="story__title-b">One</span>
      </h1>
      <p className="lead">{h.lead}</p>
      <div className="story__actions">
        <Link href={`${base}/edificio`} className="btn btn--accent">
          {h.explore} <Arrow />
        </Link>
        <Link href={`${base}/unidades`} className="btn btn--ghost">
          {h.units}
        </Link>
      </div>
      {facts}
    </>
  );

  const roomCard = (id: string, i: number) => {
    const room = h.rooms.find((r) => r.id === id)!;
    return (
      <>
        <p className="eyebrow">
          {h.roomsEyebrow} {String(i + 1).padStart(2, "0")} · {t.provenance.ilustrativo}
        </p>
        <h3 className="display">{room.title}</h3>
        <p>{room.text}</p>
        <dl>
          {h.roomData.map((d) => (
            <div key={d}>
              <dt>{d}</dt>
              <dd>{pending}</dd>
            </div>
          ))}
        </dl>
      </>
    );
  };

  const endCard = (
    <>
      <p className="eyebrow">{h.end.eyebrow}</p>
      <h2 className="display">{h.end.title}</h2>
      <p>{h.end.text}</p>
      <div className="story__actions">
        <Link href={`${base}/edificio`} className="btn btn--accent">
          {h.end.building} <Arrow />
        </Link>
        <Link href={`${base}/unidades`} className="btn btn--ghost">
          {h.end.units}
        </Link>
        <Link href={`${base}/unidad-modelo`} className="btn btn--ghost">
          {h.end.tour}
        </Link>
      </div>
    </>
  );

  // Versión estática: movimiento reducido o dispositivo sin WebGL. Mismo relato, con imágenes fijas.
  if (static_) {
    const blocks = [
      { img: "/renders/tower-dusk.webp", body: heroText, hero: true },
      { img: "/renders/tower-close.webp", body: <PanelBody c={h.approach} /> },
      { img: "/renders/a-maquette-clay.webp", body: <PanelBody c={h.maquette} /> },
      { img: "/renders/a-maquette.webp", body: <PanelBody c={h.materials} /> },
      ...ROOMS.map((id, i) => ({ img: `/renders/a-${id}.webp`, body: roomCard(id, i) })),
      { img: "/renders/a-balcony.webp", body: endCard },
    ];
    return (
      <div className="story story--static">
        {blocks.map((b, i) => (
          <section key={i} className="story-block" data-hero={b.hero || undefined}>
            <div className="story-block__media">
              <Image src={b.img} alt="" fill sizes="100vw" preload={i === 0} />
            </div>
            <div className="story-block__body">{b.body}</div>
          </section>
        ))}
        <div className="story__seal">
          <Seal tone="dark">{t.seals.conceptLong}</Seal>
        </div>
      </div>
    );
  }

  return (
    <div className="story" ref={root}>
      <Intro t={t} ready={status !== "loading"} />
      <div className="story__sticky">
        <div className="story__poster" data-hidden={status === "ready" || undefined} aria-hidden="true">
          <HeroPoster />
        </div>
        <canvas ref={canvas} className="story__canvas" aria-hidden="true" />
        <div className="story__shade" data-phase="tower" aria-hidden="true" />
        <div className="story__flash" aria-hidden="true" />
        <div className="story__fade" aria-hidden="true" />

        <section className="story__panel story__hero" data-span={`${TL.hero[0]},${TL.hero[1]}`} data-hold="start" data-edge="0.35">
          {heroText}
        </section>
        <section className="story__panel story__card story__card--right story__card--dark" data-span={`${TL.approach[0] + 0.02},${TL.switchAt - 0.01}`}>
          <PanelBody c={h.approach} />
        </section>
        <section className="story__panel story__card story__card--light" data-span={`${TL.maquette[0]},${TL.maquette[1]}`}>
          <PanelBody c={h.maquette} />
        </section>
        <section className="story__panel story__card story__card--light story__card--right" data-span={`${TL.materials[0]},${TL.descent[0] + 0.03}`}>
          <PanelBody c={h.materials} />
        </section>
        {ROOMS.map((id, i) => {
          const [a, b] = roomSpan(i);
          return (
            <section key={id} className="story__panel story__card story__card--glass" data-span={`${a + 0.008},${b - 0.008}`} data-edge="0.25">
              {roomCard(id, i)}
            </section>
          );
        })}
        <section className="story__panel story__end" data-span={`${TL.end[0]},${TL.end[1]}`} data-hold="end" data-edge="0.3">
          {endCard}
        </section>

        <ol className="story__chapters" aria-hidden="true">
          <li data-chapter>01</li>
          <li data-chapter>02</li>
          <li data-chapter>03</li>
          <li data-chapter>04</li>
        </ol>
        <div className="story__bar" aria-hidden="true">
          <i />
        </div>
        <p className="story__hint" aria-hidden="true">
          <span />
          {h.scroll}
        </p>
        <div className="story__seal">
          <Seal tone="dark">{t.seals.concept}</Seal>
        </div>
      </div>
    </div>
  );
}

function PanelBody({ c }: { c: { eyebrow: string; title: string; text: string } }) {
  return (
    <>
      <p className="eyebrow">{c.eyebrow}</p>
      <h2 className="display">{c.title}</h2>
      <p>{c.text}</p>
    </>
  );
}

/** Póster del relato con dirección de arte: una sola descarga (horizontal o vertical) según la proporción. */
function HeroPoster() {
  const common = { alt: "", sizes: "100vw", fill: true } as const;
  const { props: { srcSet: tall } } = getImageProps({ ...common, src: "/renders/story-hero-portrait.webp" });
  const { props: { srcSet: wide, ...rest } } = getImageProps({ ...common, src: "/renders/story-hero.webp", preload: true });
  return (
    <picture>
      <source media="(max-aspect-ratio: 9/10)" srcSet={tall} />
      <img {...rest} srcSet={wide} alt="" />
    </picture>
  );
}
