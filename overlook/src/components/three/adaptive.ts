import type { WebGLRenderer } from "three";

/**
 * Resolución adaptativa: mide el tiempo real entre cuadros y ajusta el pixel ratio
 * para sostener ~60 fps. Baja rápido si el equipo no llega; sube despacio (con
 * histéresis) cuando sobra margen, así no oscila.
 */
export class AdaptiveResolution {
  private acc = 0;
  private samples = 0;
  private good = 0;
  private last = 0;
  current: number;

  constructor(
    private renderer: WebGLRenderer,
    private max: number,
    private min: number,
    private apply: () => void,
  ) {
    this.current = max;
  }

  /** Llamar una vez por cuadro con el timestamp de requestAnimationFrame. */
  tick(now: number) {
    if (this.last) {
      const dt = now - this.last;
      // Pausas largas (pestaña oculta, carga) no cuentan.
      if (dt < 120) {
        this.acc += dt;
        this.samples++;
      }
    }
    this.last = now;
    if (this.samples < 45) return;
    const avg = this.acc / this.samples;
    this.acc = 0;
    this.samples = 0;
    if (avg > 18.5 && this.current > this.min) {
      this.good = 0;
      this.set(Math.max(this.min, this.current - (avg > 26 ? 0.35 : 0.2)));
    } else if (avg < 15 && this.current < this.max) {
      if (++this.good >= 3) {
        this.good = 0;
        this.set(Math.min(this.max, this.current + 0.1));
      }
    } else {
      this.good = 0;
    }
  }

  /** Reiniciar la medición al reanudar el loop. */
  reset() {
    this.last = 0;
    this.acc = 0;
    this.samples = 0;
  }

  private set(value: number) {
    this.current = Math.round(value * 100) / 100;
    this.renderer.setPixelRatio(this.current);
    this.apply();
  }
}
