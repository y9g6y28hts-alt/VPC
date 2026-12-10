import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {clamp, ease, keys, mix, prog} from '../../../lib/ease';
import {MONO, SANS, SERIF} from '../../../lib/fonts';
import {Rise} from '../../../lib/type';
import {M} from '../timeline';

/**
 * S04 · DIGITAL PRESENCE — out of the dark, a carousel of ten touchpoints of
 * one CONCEPT brand (N°04) turns in depth: site, product page, posts, app,
 * email, outdoor, packaging, store finder. The camera rises and tilts until
 * the carousel reads as a crown of screens, then the crown contracts into a
 * single point that bursts into S05.
 */
const ink = '#0A0A0B';
const paper = '#F3F2EE';
const clay = '#A65E3F';
const PW = 520;
const PH = 920;
const N = 10;
const RAD = (N * (PW + 44)) / (2 * Math.PI);

const Frame: React.FC<{bg?: string; children: React.ReactNode}> = ({bg = paper, children}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden', fontFamily: SANS, color: bg === paper ? ink : paper}}>{children}</div>
);
const Tag: React.FC<{t: string; c?: string; style?: React.CSSProperties}> = ({t, c, style}) => (
  <div style={{fontFamily: MONO, fontSize: 15, letterSpacing: '0.18em', color: c, ...style}}>{t}</div>
);
const Plate: React.FC<{src: string; k: number; style?: React.CSSProperties}> = ({src, k, style}) => (
  <div style={{position: 'absolute', overflow: 'hidden', ...style}}>
    <Img src={staticFile(`plates/${src}`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.25 - 0.15 * k})`}} />
  </div>
);

const PANELS: Array<(t: number) => React.ReactNode> = [
  // 1 website hero
  (t) => (
    <Frame>
      <Plate src="sea.jpg" k={clamp(t / 60)} style={{inset: 0}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: 28, display: 'flex', justifyContent: 'space-between', color: paper}}>
        <Tag t="N°04 MINERAL" />
        <Tag t="SHOP · RITUALS" />
      </div>
      <div style={{position: 'absolute', left: 30, bottom: 60, color: paper, fontFamily: SERIF, fontSize: 92, lineHeight: 0.92}}>
        Rituals
        <br />
        <i>of the sea.</i>
      </div>
    </Frame>
  ),
  // 2 product page
  (t) => (
    <Frame>
      <Plate src="stone.jpg" k={clamp(t / 60)} style={{left: 0, right: 0, top: 0, height: 560}} />
      <div style={{position: 'absolute', left: 30, top: 300, width: 150, height: 250, borderRadius: '70px 70px 12px 12px', background: 'linear-gradient(90deg,#d9d3c6,#f4efe5 45%,#cbc4b5)', boxShadow: '0 20px 40px rgba(0,0,0,.25)'}} />
      <div style={{position: 'absolute', left: 30, top: 600}}>
        <Tag t="BODY · 100 ML" c="#5C5D5F" />
        <div style={{fontSize: 44, fontWeight: 600, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1}}>Sea Salt Body Oil</div>
        <div style={{display: 'flex', gap: 12, marginTop: 26}}>
          <div style={{flex: 1, height: 70, borderRadius: 40, background: ink, color: paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>Add to ritual</div>
          <div style={{width: 70, height: 70, borderRadius: 40, border: `1.5px solid ${ink}`}} />
        </div>
      </div>
    </Frame>
  ),
  // 3 social post
  (t) => (
    <Frame bg={clay}>
      <div style={{position: 'absolute', left: 34, top: 40}}>
        <Tag t="@N°04 · POST" c="rgba(243,242,238,.75)" />
      </div>
      <div style={{position: 'absolute', left: 34, top: 230, fontSize: 118, fontWeight: 700, letterSpacing: '-0.055em', lineHeight: 0.9, color: paper, fontVariationSettings: `'wdth' ${mix(75, 100, ease.p3InOut(clamp((t % 60) / 30)))}`}}>
        Less,
        <br />
        but
        <br />
        better.
      </div>
      <div style={{position: 'absolute', left: 34, bottom: 40, display: 'flex', gap: 10}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{width: 14, height: 14, borderRadius: 14, background: i === Math.floor(t / 8) % 5 ? paper : 'rgba(243,242,238,.35)'}} />
        ))}
      </div>
    </Frame>
  ),
  // 4 app
  (t) => (
    <Frame bg={ink}>
      <div style={{position: 'absolute', left: 30, right: 30, top: 34}}>
        <Tag t="N°04 APP" c="rgba(243,242,238,.55)" />
        <div style={{fontSize: 54, fontWeight: 600, letterSpacing: '-0.03em', marginTop: 24, lineHeight: 1}}>
          Your ritual,
          <br />
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400}}>today</span>
        </div>
        {['Morning · sea salt rinse', 'Noon · mineral mist', 'Evening · body oil'].map((r, i) => {
          const on = t > 10 + i * 9;
          return (
            <div key={r} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 110, borderTop: '1px solid rgba(243,242,238,.14)', marginTop: i ? 0 : 50}}>
              <span style={{fontSize: 26}}>{r}</span>
              <div style={{width: 64, height: 36, borderRadius: 36, background: on ? paper : 'rgba(243,242,238,.18)', position: 'relative'}}>
                <div style={{position: 'absolute', top: 4, left: on ? 32 : 4, width: 28, height: 28, borderRadius: 28, background: on ? ink : '#8E9093'}} />
              </div>
            </div>
          );
        })}
      </div>
    </Frame>
  ),
  // 5 email
  (t) => (
    <Frame>
      <div style={{padding: 30}}>
        <Tag t="NEWSLETTER · NO. 12" c="#5C5D5F" />
        <div style={{fontFamily: SERIF, fontSize: 80, lineHeight: 0.95, marginTop: 30}}>
          The Winter
          <br />
          <i>Edit</i>
        </div>
      </div>
      <Plate src="plaster.jpg" k={clamp(t / 60)} style={{left: 30, right: 30, top: 330, height: 420}} />
      <div style={{position: 'absolute', left: 30, top: 780, fontSize: 22, color: '#5C5D5F', lineHeight: 1.4, width: 440}}>Four quiet rituals for the shortest days of the year.</div>
    </Frame>
  ),
  // 6 outdoor poster
  (t) => (
    <Frame bg={ink}>
      <Plate src="dunes.jpg" k={clamp(t / 60)} style={{inset: 0, opacity: 0.85}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontSize: 210, fontWeight: 700, letterSpacing: '-0.06em', color: paper, fontVariationSettings: "'wdth' 75"}}>SLOW.</div>
      <Tag t="N°04 — OUTDOOR 48 SHEET" c={paper} style={{position: 'absolute', left: 30, bottom: 30}} />
    </Frame>
  ),
  // 7 packaging system
  () => (
    <Frame bg="#E6E1D6">
      <Tag t="PACKAGING SYSTEM" c="#5C5D5F" style={{position: 'absolute', left: 30, top: 34}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 40 + i * 150, top: 200 + (i % 2) * 60, width: 130, height: 520, borderRadius: 18, background: [ink, '#F3F2EE', clay][i], boxShadow: '0 24px 40px rgba(0,0,0,.18)', color: i === 1 ? ink : paper, padding: 16, boxSizing: 'border-box'}}>
          <div style={{fontFamily: MONO, fontSize: 13, letterSpacing: '0.14em', writingMode: 'vertical-rl', transform: 'rotate(180deg)', position: 'absolute', bottom: 20, left: 18}}>{['N°04 · SALT', 'N°04 · MIST', 'N°04 · OIL'][i]}</div>
        </div>
      ))}
    </Frame>
  ),
  // 8 store finder
  (t) => (
    <Frame>
      <Tag t="FIND A STORE" c="#5C5D5F" style={{position: 'absolute', left: 30, top: 34}} />
      <svg width={520} height={600} style={{position: 'absolute', left: 0, top: 110}}>
        {Array.from({length: 12}, (_, i) => (
          <path key={i} d={`M-20,${30 + i * 50} C140,${i * 52} 320,${70 + i * 44} 560,${20 + i * 50}`} fill="none" stroke="rgba(10,10,11,.12)" strokeWidth={1.5} />
        ))}
        {[[120, 180], [300, 260], [210, 420], [400, 140], [360, 470]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x},${y}) scale(${ease.backOut(clamp((t - 8 - i * 4) / 8))})`}>
            <circle r={16} fill={i === 1 ? ink : paper} stroke={ink} strokeWidth={2} />
          </g>
        ))}
      </svg>
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 40, borderTop: `1.5px solid ${ink}`, paddingTop: 20, fontSize: 30, fontWeight: 500}}>
        3 stores near you <span style={{fontFamily: MONO, fontSize: 18, color: '#5C5D5F'}}>· 1.2 KM</span>
      </div>
    </Frame>
  ),
  // 9 story
  (t) => (
    <Frame bg={ink}>
      <Plate src="plaster.jpg" k={clamp(t / 50)} style={{inset: 0}} />
      <div style={{position: 'absolute', left: 20, right: 20, top: 20, height: 4, background: 'rgba(243,242,238,.35)'}}>
        <div style={{height: 4, width: `${clamp(t / 50) * 100}%`, background: paper}} />
      </div>
      <div style={{position: 'absolute', left: 30, bottom: 70, fontFamily: SERIF, fontSize: 90, fontStyle: 'italic', color: ink}}>New in.</div>
    </Frame>
  ),
  // 10 mark
  () => (
    <Frame bg={ink}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 220, fontWeight: 700, letterSpacing: '-0.06em', color: paper, fontVariationSettings: "'wdth' 80"}}>N°04</div>
      <Tag t="CONCEPT BRAND · FOR ILLUSTRATION" c="rgba(243,242,238,.6)" style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: 600}} />
    </Frame>
  ),
];

export const Presence: React.FC = () => {
  const f = useCurrentFrame() + M.presence - 6;
  const k = (pts: Array<[number, number]>, e = ease.p4InOut) => keys(f, pts, e);
  const appear = ease.expoOut(clamp((f - M.presence + 6) / 14));
  const bgIn = prog(f, M.presence - 1, 6);
  const spin = k([[M.presence - 6, 40], [M.rise, -150], [M.collapse, -250]], ease.p3InOut);
  const tiltX = k([[M.presence, 0], [M.rise, -4], [M.rise + 22, 58], [M.collapse, 64]]);
  const camY = k([[M.presence, 0], [M.rise, 0], [M.rise + 22, 260], [M.collapse, 260]]);
  const dist = k([[M.presence - 6, -1700], [M.presence + 12, -RAD - 260], [M.rise, -RAD - 380], [M.rise + 22, -RAD - 1500], [M.collapse, -RAD - 1700]]);
  const shrink = ease.expoIn(clamp((f - M.collapse + 2) / 10));
  const rad = RAD * (1 - shrink);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{background: ink, opacity: bgIn}} />
      <AbsoluteFill style={{opacity: bgIn, background: 'radial-gradient(ellipse 60% 40% at 50% 55%, rgba(243,242,238,.07), transparent 70%)'}} />
      <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 45%'}}>
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 960,
            transformStyle: 'preserve-3d',
            transform: `translateY(${camY}px) translateZ(${dist}px) rotateX(${tiltX}deg) rotateY(${spin}deg) scale(${1 - shrink * 0.9})`,
          }}
        >
          {PANELS.map((P, i) => {
            const a = (i / N) * 360;
            const pIn = ease.expoOut(clamp((f - M.presence + 6 - i * 0.8) / 14));
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: -PW / 2,
                  top: -PH / 2,
                  width: PW,
                  height: PH,
                  transform: `rotateY(${a}deg) translateZ(${rad}px) translateY(${(1 - pIn) * 400}px)`,
                  opacity: pIn * appear,
                  borderRadius: 14,
                  transformStyle: 'preserve-3d',
                }}
              >
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', overflow: 'hidden', borderRadius: 14}}>
                {P(f - M.presence)}
                {/* glass sheen across each screen */}
                <div style={{position: 'absolute', inset: 0, background: `linear-gradient(${100 + a * 0.2}deg, transparent 30%, rgba(255,255,255,.10) 48%, transparent 62%)`}} />
                </div>
                {/* back of the screen: carbon with a hairline frame */}
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 14, background: 'linear-gradient(160deg, #1c1c1f, #0f0f11)', boxShadow: 'inset 0 0 0 1px rgba(243,242,238,.12)'}} />
              </div>
            );
          })}
          {/* floor reflection disc */}
          <div style={{position: 'absolute', left: -RAD * 1.4, top: -RAD * 1.4, width: RAD * 2.8, height: RAD * 2.8, borderRadius: '50%', transform: `translateY(${PH / 2 + 30}px) rotateX(90deg)`, background: 'radial-gradient(closest-side, rgba(243,242,238,.08), transparent)', opacity: prog(f, M.rise, 14)}} />
        </div>
      </AbsoluteFill>
      <div style={{opacity: 1 - prog(f, M.collapse - 6, 6)}}>
        <Rise text="Present" start={M.rise + 4 - (M.presence - 6)} x={60} y={250} size={150} color={paper} weight={600} wdth={[75, 100]} />
        <Rise text="everywhere." start={M.rise + 9 - (M.presence - 6)} x={60} y={400} size={150} color={paper} weight={400} family={SERIF} italic tracking={-0.02} />
        <div style={{position: 'absolute', left: 64, top: 1600, fontFamily: MONO, fontSize: 18, letterSpacing: '0.16em', color: 'rgba(243,242,238,.72)', border: '1px solid rgba(243,242,238,.3)', padding: '8px 12px', opacity: prog(f, M.pan + 4, 8)}}>
          CONCEPT BRAND N°04 — TOUCHPOINTS FOR ILLUSTRATION
        </div>
      </div>
      {/* the crown contracts into one point */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 10,
          top: 960 + camY * 0.5 - 10,
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#FF4D1C',
          opacity: prog(f, M.collapse + 4, 3),
          transform: `scale(${1 + 0.6 * Math.sin(clamp((f - M.collapse - 4) / 6) * Math.PI)})`,
        }}
      />
    </AbsoluteFill>
  );
};
