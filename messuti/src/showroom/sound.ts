"use client";

/**
 * Sonido ambiente opcional, sintetizado (sin archivos de audio de terceros).
 * Nunca suena solo: se activa con un gesto del usuario, como exigen los navegadores.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: AudioScheduledSourceNode[] = [];

export function soundOn() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
  }
  void ctx.resume();
  if (master) {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.05, ctx.currentTime, 1.2);
    return true;
  }
  master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.4;
  filter.connect(master);
  master.connect(ctx.destination);

  // Acorde abierto (La menor add9) con leve desafinación y respiración lenta
  const freqs = [110, 164.81, 220, 246.94, 329.63];
  freqs.forEach((f, i) => {
    const osc = ctx!.createOscillator();
    osc.type = i % 2 ? "triangle" : "sine";
    osc.frequency.value = f;
    osc.detune.value = (i - 2) * 3;
    const g = ctx!.createGain();
    g.gain.value = 0.18 / (1 + i * 0.4);
    const lfo = ctx!.createOscillator();
    lfo.frequency.value = 0.03 + i * 0.011;
    const lfoGain = ctx!.createGain();
    lfoGain.gain.value = g.gain.value * 0.6;
    lfo.connect(lfoGain).connect(g.gain);
    osc.connect(g).connect(filter);
    osc.start();
    lfo.start();
    nodes.push(osc, lfo);
  });
  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.017;
  const sweepGain = ctx.createGain();
  sweepGain.gain.value = 380;
  sweep.connect(sweepGain).connect(filter.frequency);
  sweep.start();
  nodes.push(sweep);
  master.gain.setTargetAtTime(0.05, ctx.currentTime, 1.6);
  return true;
}

export function soundOff() {
  if (!ctx || !master) return;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  const c = ctx;
  setTimeout(() => {
    if (master && master.gain.value < 0.002) {
      nodes.forEach((n) => n.stop());
      nodes = [];
      master.disconnect();
      master = null;
      void c.suspend();
    }
  }, 1800);
}
