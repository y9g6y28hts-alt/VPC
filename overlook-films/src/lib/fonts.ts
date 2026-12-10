import {continueRender, delayRender, staticFile} from 'remotion';

/**
 * Brand typography (all SIL Open Font License, see public/fonts/licenses):
 * - Instrument Sans Variable (wght 400–700, wdth 75–100): display and text.
 *   The width axis is animated for typography morphing.
 * - Instrument Serif Italic: one editorial accent word per film, never more.
 * - Geist Mono Variable: technical micro-typography (indices, coordinates).
 */
export const SANS = '"OL Sans", "Instrument Sans Variable", sans-serif';
export const SERIF = '"OL Serif", serif';
export const MONO = '"OL Mono", monospace';

const faces: Array<[string, string, FontFaceDescriptors]> = [
  ['OL Sans', 'fonts/InstrumentSans-Variable.woff2', {weight: '400 700', stretch: '75% 100%'}],
  ['OL Serif', 'fonts/InstrumentSerif-Italic.woff2', {style: 'italic', weight: '400'}],
  ['OL Serif', 'fonts/InstrumentSerif-Regular.woff2', {style: 'normal', weight: '400'}],
  ['OL Mono', 'fonts/GeistMono-Variable.woff2', {weight: '100 900'}],
];

let ready: Promise<void> | null = null;

export const fontsReady = (): Promise<void> => {
  if (ready) return ready;
  const handle = delayRender('Loading brand fonts');
  ready = Promise.all(
    faces.map(async ([family, file, desc]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, desc);
      await face.load();
      document.fonts.add(face);
    }),
  ).then(() => {
    continueRender(handle);
  });
  return ready;
};

fontsReady();
