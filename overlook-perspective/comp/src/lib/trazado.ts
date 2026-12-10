import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';

/*
 * Trazado tipográfico calculado (sin medir el DOM): posición x de cada letra
 * con interletra y kerning por pares, tal como lo compone el navegador.
 * x_i = ancho(palabra[0..i]) - avance(palabra[i]); el kerning del par (i-1, i)
 * queda incluido.
 */
export type Trazado = {x: number[]; ancho: number};

export const useTrazado = (texto: string, peso: number, cuerpo: number, familia: string, interletra: number) => {
  const [t, setT] = useState<Trazado | null>(null);
  const [h] = useState(() => delayRender(`trazado ${texto}`));
  useEffect(() => {
    const font = `${peso} ${cuerpo}px ${familia}`;
    document.fonts.load(font).then(() => {
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.font = font;
      (ctx as unknown as {letterSpacing: string}).letterSpacing = `${interletra}px`;
      const w = (s: string) => ctx.measureText(s).width;
      const x = texto.split('').map((ch, i) => w(texto.slice(0, i + 1)) - w(ch));
      setT({x, ancho: w(texto)});
      continueRender(h);
    });
  }, [texto, peso, cuerpo, familia, interletra, h]);
  return t;
};
