import { h } from './dom.js';

/**
 * One shared player for the recorded project summaries (shared/audio/).
 * A Listen button is a toggle: aria-pressed says whether its summary is playing.
 * Starting one summary stops any other, and closing the showcase stops it too.
 */
const player = typeof Audio === 'undefined' ? null : new Audio();
if (player) {
  player.preload = 'none';
  for (const type of ['pause', 'ended', 'error', 'play'] as const) player.addEventListener(type, () => sync());
}

/** A Listen toggle for `src`, in the app's own button style. */
export function listenButton(src: string, className: string): HTMLButtonElement {
  return h(
    'button',
    { type: 'button', class: className, 'data-listen': src, 'aria-pressed': 'false', onclick: (event: Event) => toggle(event.currentTarget as HTMLElement) },
    h('span', { class: 'bw-listen__glyph', 'aria-hidden': 'true' }, '▶ '),
    // Narrow showcases show the short label; the full one stays the accessible name.
    h('span', {}, h('span', { class: 'bw-label-full' }, 'Listen to summary'), h('span', { class: 'bw-label-short', 'aria-hidden': 'true' }, 'Listen')),
  );
}

/** Stops whatever summary is playing. */
export function stopListening(): void {
  if (player && !player.paused) player.pause();
}

function toggle(button: HTMLElement): void {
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

function sync(): void {
  const playing = player && !player.paused && !player.ended ? player.src : '';
  for (const button of document.querySelectorAll<HTMLElement>('[data-listen]')) {
    const on = playing !== '' && new URL(button.dataset.listen!, document.baseURI).href === playing;
    button.setAttribute('aria-pressed', String(on));
    const glyph = button.querySelector('.bw-listen__glyph');
    if (glyph) glyph.textContent = on ? '❚❚ ' : '▶ ';
  }
}
