/**
 * One shared player for the recorded project summaries (shared/audio/).
 * A Listen button is a toggle: aria-pressed says whether its summary is playing.
 * Starting one summary stops any other, and closing or leaving a day stops it too.
 */
const player = typeof Audio === 'undefined' ? null : new Audio();
if (player) {
  player.preload = 'none';
  for (const type of ['pause', 'ended', 'error', 'play'] as const) player.addEventListener(type, () => sync());
}

const PLAY = '<path d="M7 4.5v11l9-5.5z"/>';
const PAUSE = '<path d="M7 4.5v11M13 4.5v11"/>';

/**
 * A Listen toggle for `src`. `className` carries the app's own button look;
 * `label` (trusted HTML) replaces the words, for example with a short and a long form.
 */
export function listenHtml(src: string, className: string, escape: (value: string) => string, label = 'Listen to summary'): string {
  return `<button type="button" class="${className}" data-listen="${escape(src)}" aria-pressed="false">${label}<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">${PLAY}</svg></button>`;
}

/** Plays or pauses the summary behind a Listen button. */
export function toggleListen(button: HTMLElement): void {
  const src = button.dataset.listen;
  if (!player || !src) return;
  const url = new URL(src, document.baseURI).href;
  if (player.src === url && !player.paused) {
    player.pause();
    return;
  }
  if (player.src !== url) player.src = url;
  void player.play().catch(() => sync());
}

/** Stops whatever summary is playing. */
export function stopListening(): void {
  if (player && !player.paused) player.pause();
}

function sync(): void {
  const playing = player && !player.paused && !player.ended ? player.src : '';
  for (const button of document.querySelectorAll<HTMLElement>('[data-listen]')) {
    const on = playing !== '' && new URL(button.dataset.listen!, document.baseURI).href === playing;
    button.setAttribute('aria-pressed', String(on));
    const icon = button.querySelector('svg');
    if (icon) icon.innerHTML = on ? PAUSE : PLAY;
  }
}
