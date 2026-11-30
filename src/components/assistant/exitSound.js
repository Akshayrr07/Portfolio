// Synthesised UI sounds for the guide (Web Audio, no audio files).
// The AudioContext constructor is injected so the maths can be tested in Node.

export const COOLDOWN_MS = 15000;
const FLOOR = 0.0001; // exponential ramps cannot target 0
const MASTER_GAIN = 0.12;

export const shouldPlay = (now, last, cooldown = COOLDOWN_MS) => last == null || now - last >= cooldown;

const chains = new WeakMap();

// master gain -> low-pass -> destination, built once per context.
const getChain = (ctx) => {
  let chain = chains.get(ctx);
  if (!chain) {
    const master = ctx.createGain();
    master.gain.value = MASTER_GAIN;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    filter.Q.value = 0.7;
    master.connect(filter);
    filter.connect(ctx.destination);
    chain = master;
    chains.set(ctx, chain);
  }
  return chain;
};

const note = (ctx, out, { f0, f1, start, dur, peak, attack = 0.012 }) => {
  const t0 = ctx.currentTime + start;
  const end = t0 + dur;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.exponentialRampToValueAtTime(f1, end);
  gain.gain.setValueAtTime(FLOOR, t0);
  gain.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  gain.gain.exponentialRampToValueAtTime(FLOOR, end);
  osc.connect(gain);
  gain.connect(out);
  osc.start(t0);
  osc.stop(end + 0.02);
};

const run = (ctx, notes) => {
  try {
    if (!ctx || ctx.state !== 'running') return false;
    const out = getChain(ctx);
    notes.forEach((spec) => note(ctx, out, spec));
    return true;
  } catch {
    return false;
  }
};

// "bye": two falling notes, about 0.38s.
export const playBye = (ctx) =>
  run(ctx, [
    { f0: 880, f1: 660, start: 0, dur: 0.14, peak: 1 },
    { f0: 660, f1: 440, start: 0.16, dur: 0.22, peak: 0.8 },
  ]);

export const playBlip = (ctx) => run(ctx, [{ f0: 1320, f1: 1760, start: 0, dur: 0.06, peak: 0.5, attack: 0.005 }]);

export const playWake = (ctx) => run(ctx, [{ f0: 440, f1: 660, start: 0, dur: 0.12, peak: 0.6 }]);

// One context, created lazily (call from a user gesture so it can start running).
export const createSoundEngine = (AudioContextCtor) => {
  if (!AudioContextCtor) return null;
  let ctx;
  try {
    ctx = new AudioContextCtor();
  } catch {
    return null;
  }
  return {
    ctx,
    isRunning: () => ctx.state === 'running',
    resume: () => {
      try {
        return Promise.resolve(ctx.resume?.()).catch(() => {});
      } catch {
        return Promise.resolve();
      }
    },
    bye: () => playBye(ctx),
    blip: () => playBlip(ctx),
    wake: () => playWake(ctx),
  };
};
