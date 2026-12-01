import { PARK_PALETTE } from './park-palette.js';
import { h } from './dom.js';
import { mulberry32 } from './motion.js';
import { pixelSvg } from './pixel.js';
import { CLOUD, GLIDER_CHAIR, MOON, PALM, SUN } from './sprites.js';
import { CAVEMAN_CHAIR, LIGHTHOUSE, SAILBOAT, SURFER_WAIT } from './sprites-santa-cruz.js';
import { capitola, wharf } from './wharf.js';

export interface Layer {
  el: HTMLElement;
  depth: number;
}

function layer(name: string, depth: number, width: number): Layer {
  const el = h('div', { class: `bw-scenery bw-scenery--${name}`, 'aria-hidden': 'true' });
  el.style.setProperty('--depth', String(depth));
  el.style.setProperty('--span', `${width}px`);
  return { el, depth };
}

function place(el: HTMLElement, vars: Record<string, string>): HTMLElement {
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  return el;
}

/** Parallax layers sized so each covers the world at its own scroll rate. */
export function buildScenery(worldWidth: number, viewport: number): Layer[] {
  const rand = mulberry32(2026);
  const span = (depth: number): number => Math.ceil(viewport + worldWidth * depth);

  const clouds = layer('clouds', 0.12, span(0.12));
  for (let x = 40; x < span(0.12); x += 240 + rand() * 280) {
    const cloud = h('span', { class: 'bw-scenery__cloud' }, pixelSvg(CLOUD, { scale: rand() > 0.5 ? 3 : 2, palette: PARK_PALETTE }));
    clouds.el.append(place(cloud, { '--x': `${Math.round(x)}px`, '--y': `${Math.round(4 + rand() * 22)}%` }));
  }

  const sea = layer('sea', 0.3, span(0.3));
  /* Only at the end of the boardwalk: the wharf bleeding off the right, and
     Capitola across the bay on the left. endX is the sea layer's left edge
     in view once the world is scrolled all the way. */
  const endX = Math.max(0, worldWidth - viewport) * 0.3;
  sea.el.append(capitola(endX + viewport * 0.04, viewport * 0.36));
  sea.el.append(wharf(endX + viewport * 0.44, viewport * 0.56 + 48));
  for (let x = 640; x < endX + viewport * 0.36; x += 1100 + rand() * 700) {
    const boat = h('span', { class: 'bw-scenery__boat' }, pixelSvg(SAILBOAT, { scale: 2, palette: PARK_PALETTE }));
    sea.el.append(place(boat, { '--x': `${Math.round(x)}px` }));
  }
  sea.el.append(lighthousePoint(Math.round(viewport * 0.72)));

  const palms = layer('palms', 0.6, span(0.6));
  for (let x = 120; x < span(0.6); x += 360 + rand() * 340) {
    const palm = h('span', { class: 'bw-scenery__palm' }, pixelSvg(PALM, { scale: 3, palette: PARK_PALETTE }));
    palms.el.append(place(palm, { '--x': `${Math.round(x)}px` }));
  }

  return [clouds, sea, palms];
}

/**
 * Lighthouse on the point with surfers waiting for a set, a nod to the
 * Santa Cruz lighthouse and the surf break below it.
 */
function lighthousePoint(x: number): HTMLElement {
  return place(
    h(
      'span',
      { class: 'bw-scenery__point' },
      h('span', { class: 'bw-scenery__lighthouse' }, pixelSvg(LIGHTHOUSE, { scale: 1.5, palette: PARK_PALETTE })),
      h('span', { class: 'bw-scenery__surfer' }, pixelSvg(SURFER_WAIT, { scale: 1, palette: PARK_PALETTE })),
      h('span', { class: 'bw-scenery__surfer bw-scenery__surfer--2' }, pixelSvg(SURFER_WAIT, { scale: 1, palette: PARK_PALETTE })),
    ),
    { '--x': `${x}px` },
  );
}

export function buildSky(): HTMLElement {
  return h(
    'div',
    { class: 'bw-sky', 'aria-hidden': 'true' },
    h('span', { class: 'bw-sky__stars' }),
    h('span', { class: 'bw-sky__sun' }, pixelSvg(SUN, { scale: 3, palette: PARK_PALETTE })),
    h('span', { class: 'bw-sky__moon' }, pixelSvg(MOON, { scale: 3, palette: PARK_PALETTE })),
  );
}

const CHAIR_COLORS = ['#F83800', '#F8B800', '#0058F8', '#00A800', '#F878F8'];

/**
 * Sky Glider chairlift, a nod to the Santa Cruz Beach Boardwalk. It runs over
 * the booths with a tower at each listed booth index (0-based). Positions are
 * CSS calc() off the world's --start/--spacing vars, so it follows layout.
 */
export function skyGlider(towers: readonly number[], onCaveman?: () => void): HTMLElement | null {
  if (towers.length < 2) return null;
  const first = Math.min(...towers);
  const last = Math.max(...towers);
  const root = h('div', { class: 'bw-glider', 'aria-hidden': 'true' });
  root.style.setProperty('--i0', String(first));
  root.style.setProperty('--i1', String(last));

  towers.forEach((i, n) => {
    const tower = h('span', { class: 'bw-glider__tower' });
    tower.style.setProperty('--i', String(i));
    if (n === 0) tower.append(h('span', { class: 'bw-glider__sign' }, 'SKY GLIDER'));
    root.append(tower);
  });

  const perLine = Math.max(4, (last - first) * 2);
  for (const line of ['out', 'back'] as const) {
    const cable = h('span', { class: `bw-glider__cable bw-glider__cable--${line}` });
    for (let k = 0; k < perLine; k += 1) {
      const color = CHAIR_COLORS[(k + (line === 'back' ? 2 : 0)) % CHAIR_COLORS.length] ?? '#F83800';
      /* Two cavemen ride: one heading out, one on his way back */
      const caveman = (line === 'out' && k === 1) || (line === 'back' && k === Math.floor(perLine / 2));
      const chair = caveman ? cavemanChair(onCaveman, line === 'back' ? '#F83800' : '#F8B800') : h('span', { class: 'bw-glider__chair' }, pixelSvg(GLIDER_CHAIR, { scale: 1.5, palette: { ...PARK_PALETTE, c: color } }));
      chair.style.setProperty('--p', (k / perLine).toFixed(4));
      cable.append(chair);
    }
    root.append(cable);
  }
  return root;
}

/** The Sky Glider's most famous riders. Tapping one is an easter egg. */
function cavemanChair(onTap?: () => void, color = '#F8B800'): HTMLElement {
  const chair = h(
    'span',
    { class: 'bw-glider__chair bw-glider__chair--caveman' },
    h('span', { class: 'bw-caveman__bubble' }, 'OOGA!'),
    pixelSvg(CAVEMAN_CHAIR, { scale: 1.5, palette: { ...PARK_PALETTE, c: color } }),
  );
  if (onTap) {
    const hit = h('button', { type: 'button', class: 'bw-caveman__hit', tabindex: -1 });
    hit.addEventListener('click', onTap);
    chair.append(hit);
  }
  return chair;
}
