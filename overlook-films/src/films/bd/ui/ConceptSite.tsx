import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, ease} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';

/**
 * A demonstrative luxury-hospitality website, designed for the film. It is a
 * CONCEPT (no client): the brand slot reads "Concept N°01". Imagery is the
 * procedural photography in public/plates. `reveal(y)` gives each block a
 * scroll-driven entrance like on a real site.
 */
export const SITE_H = 4700;

const ink = '#0A0A0B';
const paper = '#F3F2EE';
const graphite = '#5C5D5F';

type Props = {scrollY: number; frame: number; pressed: number};

const useReveal = (scrollY: number, viewportH = 1500) => (blockTop: number, span = 600) =>
  ease.expoOut(clamp((scrollY + viewportH - blockTop) / span));

export const ConceptSite: React.FC<Props> = ({scrollY, frame, pressed}) => {
  const rv = useReveal(scrollY);
  const heroIn = ease.expoOut(clamp(frame / 26));
  const galleryX = -clamp((scrollY - 1700) / 1200) * 380;
  const imgMask = (p: number): React.CSSProperties => ({clipPath: `inset(${(1 - p) * 100}% 0 0 0)`});
  const rise = (p: number, d = 60): React.CSSProperties => ({transform: `translateY(${(1 - p) * d}px)`, opacity: p});
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SITE_H, background: paper, overflow: 'hidden', fontFamily: SANS, color: ink}}>
      {/* nav */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px', boxSizing: 'border-box', borderBottom: '1px solid rgba(10,10,11,.12)'}}>
        <div style={{fontFamily: SERIF, fontSize: 38, letterSpacing: '-0.01em'}}>
          Concept <span style={{fontStyle: 'italic'}}>N°01</span>
        </div>
        <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: '0.18em', color: graphite}}>STAY · DINE · JOURNAL</div>
        <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: '0.16em', border: `1.5px solid ${ink}`, borderRadius: 40, padding: '12px 22px'}}>RESERVE</div>
      </div>
      {/* hero */}
      <div style={{position: 'absolute', left: 0, top: 112, width: 1080, height: 1180, overflow: 'hidden', ...imgMask(heroIn)}}>
        <Img src={staticFile('plates/dunes.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.18 - 0.12 * heroIn}) translateY(${scrollY * 0.18}px)`}} />
        <div style={{position: 'absolute', left: 56, bottom: 92, color: paper}}>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 168, lineHeight: 0.9, ...rise(ease.expoOut(clamp((frame - 8) / 22)), 80)}}>The art</div>
          <div style={{fontWeight: 700, fontSize: 132, letterSpacing: '-0.05em', lineHeight: 1, ...rise(ease.expoOut(clamp((frame - 12) / 22)), 80)}}>of arriving.</div>
        </div>
        <div style={{position: 'absolute', right: 56, top: 48, fontFamily: MONO, fontSize: 16, letterSpacing: '0.16em', color: paper, textAlign: 'right'}}>
          25°30′S
          <br />
          DESERT HOUSE
        </div>
      </div>
      <div style={{position: 'absolute', left: 56, right: 56, top: 1320, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 17, letterSpacing: '0.16em', color: graphite}}>
        <span>CONCEPT — HOSPITALITY</span>
        <span>SCROLL ↓</span>
      </div>
      {/* editorial */}
      <div style={{position: 'absolute', left: 56, top: 1480, width: 500, ...rise(rv(1480), 90)}}>
        <div style={{fontSize: 230, fontWeight: 400, letterSpacing: '-0.06em', lineHeight: 0.9, fontVariationSettings: "'wdth' 75"}}>01</div>
        <div style={{fontSize: 76, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1.0, marginTop: 30}}>A house shaped by light.</div>
        <div style={{fontSize: 27, lineHeight: 1.5, color: graphite, marginTop: 34}}>
          Rooms open to the east so the day begins on the walls. Lime plaster, stone and linen; nothing that does not need to be there.
        </div>
        <div style={{marginTop: 40, fontFamily: MONO, fontSize: 17, letterSpacing: '0.16em', borderBottom: `1.5px solid ${ink}`, display: 'inline-block', paddingBottom: 8}}>READ THE STORY →</div>
      </div>
      <div style={{position: 'absolute', left: 600, top: 1560, width: 424, height: 640, overflow: 'hidden', ...imgMask(rv(1560, 520))}}>
        <Img src={staticFile('plates/plaster.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.25 - 0.2 * rv(1560, 700)})`}} />
      </div>
      <div style={{position: 'absolute', left: 600, top: 2216, fontFamily: MONO, fontSize: 15, letterSpacing: '0.14em', color: graphite}}>FIG. 02 — MORNING, EAST WALL</div>
      {/* gallery band */}
      <div style={{position: 'absolute', left: 0, top: 2420, width: 1080, height: 1080, background: ink, color: paper}}>
        <div style={{position: 'absolute', left: 56, top: 70, fontFamily: SERIF, fontSize: 110, lineHeight: 1, ...rise(rv(2490), 70)}}>
          Rooms <span style={{fontStyle: 'italic'}}>&amp;</span> rituals
        </div>
        <div style={{position: 'absolute', left: 56, top: 250, display: 'flex', gap: 28, transform: `translateX(${galleryX}px)`}}>
          {[
            ['sea.jpg', 'THE TERRACE AT DAWN'],
            ['stone.jpg', 'BATH, TRAVERTINE'],
            ['dunes.jpg', 'THE QUIET ROUTE'],
            ['plaster.jpg', 'LIBRARY'],
          ].map(([img, cap], i) => (
            <div key={img + i} style={{width: 420}}>
              <div style={{width: 420, height: 600, overflow: 'hidden', ...imgMask(rv(2560 + i * 60, 420))}}>
                <Img src={staticFile(`plates/${img}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              </div>
              <div style={{marginTop: 18, fontFamily: MONO, fontSize: 15, letterSpacing: '0.14em', color: 'rgba(243,242,238,.7)'}}>{`0${i + 1} — ${cap}`}</div>
            </div>
          ))}
        </div>
      </div>
      {/* reservation module */}
      <div style={{position: 'absolute', left: 56, top: 3600, width: 968}}>
        <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: '0.18em', color: graphite, ...rise(rv(3600), 40)}}>04 — RESERVATIONS</div>
        <div style={{fontSize: 104, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 0.98, marginTop: 24, ...rise(rv(3640), 70)}}>
          Reserve <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400}}>your</span> stay
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', marginTop: 56, borderTop: `1.5px solid ${ink}`, ...rise(rv(3820), 50)}}>
          {[
            ['ARRIVAL', '12 Mar 2027'],
            ['DEPARTURE', '16 Mar 2027'],
            ['GUESTS', '2 adults'],
          ].map(([k, v], i) => (
            <div key={k} style={{padding: '26px 0 26px', borderRight: i < 2 ? '1px solid rgba(10,10,11,.15)' : undefined, paddingLeft: i ? 24 : 0}}>
              <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: '0.16em', color: graphite}}>{k}</div>
              <div style={{fontSize: 40, fontWeight: 500, letterSpacing: '-0.02em', marginTop: 10}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div
          data-button
          style={{
            position: 'absolute',
            left: 56,
            top: 4000,
            width: 968,
            boxSizing: 'border-box',
            height: 118,
            borderRadius: 60,
            background: pressed > 0 ? `rgb(${10 + 30 * (1 - pressed)},${10 + 30 * (1 - pressed)},${11 + 30 * (1 - pressed)})` : ink,
            color: paper,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 48px',
            fontSize: 38,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            transform: `scale(${1 - 0.03 * Math.sin(pressed * Math.PI)})`,
            ...rise(rv(3900), 40),
          }}
        >
          <span>Check availability</span>
          <span style={{fontFamily: MONO, fontSize: 30}}>→</span>
      </div>
      {/* footer */}
      <div style={{position: 'absolute', left: 0, top: 4300, width: 1080, height: 400, background: ink, color: paper}}>
        <div style={{position: 'absolute', left: 50, bottom: -40, fontWeight: 700, fontSize: 380, letterSpacing: '-0.06em', fontVariationSettings: "'wdth' 75", lineHeight: 1}}>N°01</div>
        <div style={{position: 'absolute', right: 56, top: 50, fontFamily: MONO, fontSize: 15, letterSpacing: '0.16em', textAlign: 'right', color: 'rgba(243,242,238,.6)'}}>
          CONCEPT WEBSITE
          <br />
          DESIGNED FOR THIS FILM
        </div>
      </div>
    </div>
  );
};

/** Screen-space rect of the reservation button inside the page (page coords). */
export const BUTTON_RECT = {x: 56, y: 4000, w: 968, h: 118};
