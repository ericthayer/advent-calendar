import { h } from './dom.js';

/** Casino arcade with a copper-domed corner tower, viewed from the pier. */
export function colonnade(cell = 4): HTMLElement {
  const building = h('img', {
    src: './art/colonnade.png',
    alt: '',
    width: 400,
    height: 168,
    draggable: false,
  });
  const el = h('span', { class: 'bw-colonnade', 'aria-hidden': 'true' }, building);
  el.style.setProperty('--colonnade-base-w', `${200 * cell}px`);
  return el;
}
