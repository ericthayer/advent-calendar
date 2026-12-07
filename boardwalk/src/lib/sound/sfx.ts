import { CUES, type Cue, type Note } from './cues.js';
import { routeAsMedia } from './mediaRoute.js';
import { soundPref } from './pref.js';

/**
 * One small Web Audio synth for every sound in the game. Call `sfx(cue)` from
 * any interaction; it does nothing while sound is off, the tab is hidden, or
 * the browser hasn't let audio start yet. iOS and Chrome only start audio
 * inside a tap or key press, so the first gesture after sound is on unlocks it.
 *
 * iOS files Web Audio as "ambient" sound, which the silent switch mutes, and
 * most phones live on silent. Sound here is something the visitor switched on
 * on purpose, so while it is on the page asks to be media playback instead,
 * like a video would (see mediaRoute.ts).
 */
const VOLUME = 0.16;
/** Same cue again within this many ms is dropped, so fast taps don't pile up. */
const REPEAT_MS = 45;
/** A cue that waited longer than this for audio to unlock is dropped. */
const STALE_MS = 800;

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let noise: AudioBuffer | null = null;
const lastPlayed = new Map<Cue, number>();

function context(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof AudioContext === 'undefined') return null;
  ctx = new AudioContext({ latencyHint: 'interactive' });
  out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(ctx.destination);
  noise = whiteNoise(ctx);
  return ctx;
}

/** Starts (or resumes) audio. Only works inside a user gesture. */
function unlock(): void {
  if (!soundPref.on) return;
  routeAsMedia(true);
  const c = context();
  if (!c || c.state === 'running') return;
  void c.resume().catch(() => undefined);
  // iOS wants a sound to actually start inside the gesture.
  const blip = c.createBufferSource();
  blip.buffer = c.createBuffer(1, 1, c.sampleRate);
  blip.connect(c.destination);
  blip.start();
}

for (const type of ['pointerdown', 'keydown', 'touchend'] as const) {
  addEventListener(type, unlock, { capture: true, passive: true });
}
soundPref.subscribe((on) => {
  routeAsMedia(on);
  if (!ctx) return;
  void (on ? ctx.resume() : ctx.suspend()).catch(() => undefined);
});
document.addEventListener('visibilitychange', () => {
  if (ctx && document.hidden) void ctx.suspend().catch(() => undefined);
  else if (ctx && soundPref.on) void ctx.resume().catch(() => undefined);
});

/** Plays a cue now, or after `delay` seconds. */
export function sfx(cue: Cue, delay = 0): void {
  if (!soundPref.on || document.hidden) return;
  const c = context();
  if (!c || !out) return;
  const now = performance.now();
  if (now - (lastPlayed.get(cue) ?? -Infinity) < REPEAT_MS) return;
  lastPlayed.set(cue, now);
  const dest = out;
  const score = (): void => schedule(c, dest, cue, c.currentTime + 0.005 + delay);
  if (c.state === 'running') return score();
  // Still locked: try now, and play only if it opens right away. A suspended
  // clock would otherwise bank cues and fire them all at once later.
  unlock();
  void c.resume().then(() => {
    if (performance.now() - now < STALE_MS) score();
  }, () => undefined);
}

/** Schedules a cue's notes into any audio graph (also used to render previews offline). */
export function schedule(c: BaseAudioContext, dest: AudioNode, cue: Cue, t0: number): void {
  noise ??= whiteNoise(c);
  for (const note of CUES[cue]) voice(c, dest, note, t0);
}

function whiteNoise(c: BaseAudioContext): AudioBuffer {
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function voice(c: BaseAudioContext, dest: AudioNode, n: Note, t0: number): void {
  const start = t0 + n.at;
  const end = start + n.d;
  const amp = c.createGain();
  const peak = n.v ?? 0.5;
  // Fast attack, short exponential tail: chiptune pluck, no clicks.
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(peak, start + 0.005);
  amp.gain.setValueAtTime(peak, Math.max(start + 0.005, end - 0.03));
  amp.gain.exponentialRampToValueAtTime(0.0001, end);
  amp.connect(dest);

  let src: AudioScheduledSourceNode;
  if (n.wave === 'noise') {
    const buf = c.createBufferSource();
    buf.buffer = noise;
    buf.loop = true;
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(n.f, start);
    if (n.to) band.frequency.exponentialRampToValueAtTime(n.to, end);
    band.Q.value = 0.9;
    buf.connect(band).connect(amp);
    src = buf;
  } else {
    const osc = c.createOscillator();
    osc.type = n.wave;
    osc.frequency.setValueAtTime(n.f, start);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    osc.connect(amp);
    src = osc;
  }
  src.start(start);
  src.stop(end + 0.02);
  src.addEventListener('ended', () => amp.disconnect(), { once: true });
}

export type { Cue };
