import {continueRender, delayRender, staticFile} from 'remotion';
import {MONO, SANS} from './marca';

let started = false;
export const cargarFuentes = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const h = delayRender('fuentes');
  const faces = [
    new FontFace(SANS, `url(${staticFile('fonts/InstrumentSans-Variable.woff2')}) format('woff2')`, {
      weight: '400 700',
      stretch: '75% 100%',
    }),
    new FontFace(MONO, `url(${staticFile('fonts/GeistMono-Variable.woff2')}) format('woff2')`, {
      weight: '100 900',
    }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      return document.fonts.ready;
    })
    .then(() => continueRender(h));
};
