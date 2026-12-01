import { PARK_PALETTE } from './park-palette.js';
import { h } from './dom.js';
import { grid } from './grid.js';
import { pixelSvg } from './pixel.js';

/**
 * Sun / moon easter egg: tapping the sun (or the moon at night) morphs it
 * into a hometown "SANTA CRUZ" badge in the same spot, behind the boardwalk
 * art. It morphs back on its own after a few seconds, or on the next tap. It's an original pixel homage in
 * the site's display font, not the skate company's logo. One colourway per
 * sky phase, picked in CSS from bw-app[data-sky]:
 *   day   sunset over a breaking wave, yellow lettering
 *   dusk  black disc with a sunset rim, sunset lettering
 *   night navy disc with a pale crescent, red lettering
 */
const R = 28;
type Variant = 'day' | 'dusk' | 'night';
/** How long the badge stays before morphing back to the sun / moon. */
const HOLD_MS = 4000;

function disc(variant: Variant): string[] {
  const size = R * 2 + 1;
  const g = grid(size, size);
  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) {
      const dx = x - R;
      const dy = y - R;
      const r = Math.hypot(dx, dy);
      if (r > R + 0.3) continue;
      if (r > R - 1.2) {
        g.set(x, y, 'k');
        continue;
      }
      if (variant === 'day') {
        const breaker = R * 0.52 + Math.round(Math.sin(x / 6) * 2);
        g.set(x, y, r > R - 3 ? 'y' : y < breaker ? 'e' : y === breaker ? 'w' : y < R ? 'z' : 'r');
      } else if (variant === 'dusk') {
        /* y is measured up from the bottom: pink on top, gold, then green */
        const rim = y > R * 1.3 ? 'p' : y > R * 0.7 ? 'y' : 'f';
        g.set(x, y, r > R - 3.2 ? rim : 'k');
      } else {
        const crescent = r < R - 5 && Math.hypot(dx - 9, dy - 5) > R - 8;
        g.set(x, y, crescent ? (Math.hypot(dx, dy) > R - 7 ? 'l' : 'w') : 'n');
      }
    }
  }
  return g.rows();
}

export interface SkyBadge {
  /** Invisible tap target laid over the sun and moon. */
  hit: HTMLButtonElement;
  /** The badge itself, swapped in for the sun / moon by `toggle()`. */
  badge: HTMLElement;
  toggle(): void;
}

export function skyBadge(onTap: () => void): SkyBadge {
  const hit = h('button', { type: 'button', class: 'bw-skyegg__hit', tabindex: -1, 'aria-hidden': 'true' });
  hit.addEventListener('click', onTap);
  const discs = (['day', 'dusk', 'night'] as const).map((v) =>
    pixelSvg(disc(v), { scale: 4, palette: PARK_PALETTE, className: `bw-skyegg__disc bw-skyegg__disc--${v}` }),
  );
  const badge = h(
    'div',
    { class: 'bw-skyegg', 'aria-hidden': 'true' },
    ...discs,
    h('span', { class: 'bw-skyegg__word' }, h('span', {}, 'SANTA'), h('span', {}, 'CRUZ')),
  );
  let timer = 0;
  const toggle = (): void => {
    window.clearTimeout(timer);
    const on = badge.toggleAttribute('showing');
    if (on) timer = window.setTimeout(() => badge.toggleAttribute('showing', false), HOLD_MS);
  };
  return { hit, badge, toggle };
}
