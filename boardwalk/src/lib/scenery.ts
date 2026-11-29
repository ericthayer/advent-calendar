import { h } from './dom.js';
import { mulberry32 } from './motion.js';
import { pixelSvg, svgEl } from './pixel.js';
import { CLOUD, GLIDER_CHAIR, MOON, PALM, SUN } from './sprites.js';
import { CAVEMAN_CHAIR, LIGHTHOUSE, SURFER_WAIT } from './sprites-santa-cruz.js';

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
    const cloud = h('span', { class: 'bw-scenery__cloud' }, pixelSvg(CLOUD, { scale: rand() > 0.5 ? 6 : 4 }));
    clouds.el.append(place(cloud, { '--x': `${Math.round(x)}px`, '--y': `${Math.round(4 + rand() * 22)}%` }));
  }

  const sea = layer('sea', 0.3, span(0.3));
  for (let x = 260; x < span(0.3); x += 820 + rand() * 520) {
    const pier = h('span', { class: 'bw-scenery__pier' });
    sea.el.append(place(pier, { '--x': `${Math.round(x)}px`, '--w': `${Math.round(200 + rand() * 200)}px` }));
  }
  for (let x = 640; x < span(0.3); x += 1100 + rand() * 700) {
    const boat = h('span', { class: 'bw-scenery__boat' });
    sea.el.append(place(boat, { '--x': `${Math.round(x)}px` }));
  }
  sea.el.append(lighthousePoint(Math.round(viewport * 0.72)));

  const palms = layer('palms', 0.6, span(0.6));
  for (let x = 120; x < span(0.6); x += 360 + rand() * 340) {
    const palm = h('span', { class: 'bw-scenery__palm' }, pixelSvg(PALM, { scale: 6 }));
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
      h('span', { class: 'bw-scenery__lighthouse' }, pixelSvg(LIGHTHOUSE, { scale: 3 })),
      h('span', { class: 'bw-scenery__surfer' }, pixelSvg(SURFER_WAIT, { scale: 2 })),
      h('span', { class: 'bw-scenery__surfer bw-scenery__surfer--2' }, pixelSvg(SURFER_WAIT, { scale: 2 })),
    ),
    { '--x': `${x}px` },
  );
}

export function buildSky(): HTMLElement {
  return h(
    'div',
    { class: 'bw-sky', 'aria-hidden': 'true' },
    h('span', { class: 'bw-sky__stars' }),
    h('span', { class: 'bw-sky__sun' }, pixelSvg(SUN, { scale: 6 })),
    h('span', { class: 'bw-sky__moon' }, pixelSvg(MOON, { scale: 6 })),
  );
}

/** A crisp-edged Ferris wheel for "ride" booths. */
export function ferrisWheel(): HTMLElement {
  const svg = svgEl('svg', { viewBox: '0 0 120 132', width: 264, height: 290, 'shape-rendering': 'crispEdges', class: 'bw-wheel__svg' });
  svg.setAttribute('aria-hidden', 'true');
  svg.append(
    svgEl('path', { d: 'M60 60 L26 132 M60 60 L94 132', stroke: '#000', 'stroke-width': 6, fill: 'none' }),
    svgEl('path', { d: 'M60 60 L26 132 M60 60 L94 132', stroke: '#FCFCFC', 'stroke-width': 2, fill: 'none' }),
  );
  const rotor = svgEl('g', { class: 'bw-wheel__rotor' });
  rotor.append(
    svgEl('circle', { cx: 60, cy: 60, r: 52, fill: 'none', stroke: '#000', 'stroke-width': 7 }),
    svgEl('circle', { cx: 60, cy: 60, r: 52, fill: 'none', stroke: '#F83800', 'stroke-width': 3 }),
    svgEl('circle', { cx: 60, cy: 60, r: 30, fill: 'none', stroke: '#FCFCFC', 'stroke-width': 2 }),
  );
  const cars = ['#F8B800', '#0058F8', '#F878F8', '#00A800'];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const x = 60 + Math.cos(a) * 52;
    const y = 60 + Math.sin(a) * 52;
    rotor.append(
      svgEl('line', { x1: 60, y1: 60, x2: x, y2: y, stroke: '#FCFCFC', 'stroke-width': 2 }),
      svgEl('rect', { x: x - 6, y: y - 5, width: 12, height: 10, fill: cars[i % 4] ?? '#F8B800', stroke: '#000', 'stroke-width': 2 }),
    );
  }
  rotor.append(svgEl('rect', { x: 54, y: 54, width: 12, height: 12, fill: '#F8B800', stroke: '#000', 'stroke-width': 2 }));
  svg.append(rotor);
  return h('span', { class: 'bw-wheel', 'aria-hidden': 'true' }, svg);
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
      const chair = line === 'out' && k === 1 ? cavemanChair(onCaveman) : h('span', { class: 'bw-glider__chair' }, pixelSvg(GLIDER_CHAIR, { scale: 3, palette: { c: color } }));
      chair.style.setProperty('--p', (k / perLine).toFixed(4));
      cable.append(chair);
    }
    root.append(cable);
  }
  return root;
}

/** The Sky Glider's most famous rider. Tapping him is an easter egg. */
function cavemanChair(onTap?: () => void): HTMLElement {
  const chair = h(
    'span',
    { class: 'bw-glider__chair bw-glider__chair--caveman' },
    h('span', { class: 'bw-caveman__bubble' }, 'OOGA!'),
    pixelSvg(CAVEMAN_CHAIR, { scale: 3, palette: { c: '#F8B800' } }),
  );
  if (onTap) {
    const hit = h('button', { type: 'button', class: 'bw-caveman__hit', tabindex: -1 });
    hit.addEventListener('click', onTap);
    chair.append(hit);
  }
  return chair;
}
