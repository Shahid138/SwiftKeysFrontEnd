let ctx: AudioContext | null = null;

/** A short synthesized key click; lower and buzzier on mistakes. */
export function playClick(error: boolean) {
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = error ? "square" : "triangle";
    osc.frequency.setValueAtTime(error ? 160 : 620 + Math.random() * 120, t);
    gain.gain.setValueAtTime(error ? 0.05 : 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (error ? 0.09 : 0.045));
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    /* audio unavailable */
  }
}
