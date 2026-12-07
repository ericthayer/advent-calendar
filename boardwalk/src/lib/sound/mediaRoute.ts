/**
 * Lets the visitor's chosen sound play while an iPhone is on silent.
 *
 * iOS 17+: `navigator.audioSession.type = 'playback'` moves the page's Web
 * Audio from the ringer channel to the media channel.
 * Older iOS: a looping silent <audio> element started inside a tap does the
 * same for the whole page.
 * Both only apply while sound is on; turning it off hands the session back.
 */
interface AudioSessionLike {
  type: string;
}
type SessionNavigator = Navigator & { audioSession?: AudioSessionLike };

let keepAlive: HTMLAudioElement | null = null;

export function routeAsMedia(on: boolean): void {
  const session = (navigator as SessionNavigator).audioSession;
  if (session) {
    const type = on ? 'playback' : 'auto';
    if (session.type !== type) session.type = type;
    return;
  }
  if (!isAppleTouch()) return;
  if (!on) {
    keepAlive?.pause();
    return;
  }
  keepAlive ??= silentLoop();
  if (keepAlive.paused) void keepAlive.play().catch(() => undefined);
}

function isAppleTouch(): boolean {
  return /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
}

/** Half a second of 8 kHz mono silence as a WAV, built in memory (no file to ship). */
function silentLoop(): HTMLAudioElement {
  const samples = 4000;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (at: number, str: string): void => [...str].forEach((ch, i) => view.setUint8(at + i, ch.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) view.setUint8(44 + i, 128);
  const audio = new Audio(URL.createObjectURL(new Blob([view], { type: 'audio/wav' })));
  audio.loop = true;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('x-webkit-airplay', 'deny');
  return audio;
}
