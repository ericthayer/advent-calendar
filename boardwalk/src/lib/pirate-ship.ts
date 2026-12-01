import { PARK_PALETTE } from './park-palette.js';
import { h } from './dom.js';
import { pixelSvg, svgEl } from './pixel.js';
import { PIRATE_SHIP } from './sprites-santa-cruz.js';

/**
 * Swinging pirate ship at the end of the boardwalk (it replaced the Ferris
 * wheel). The A-frame straddles the Dec 23 and Dec 24 shops from behind, the hull full of riders
 * pendulums from the apex and clears the awning, and the sign hangs on the
 * front of the frame below the apex, like the real ride.
 * The swing is CSS, held at a gentle tilt for reduced motion.
 */
export function pirateShip(): HTMLElement {
  /* A-frame: a front pair of white truss legs and a grey back pair, 2px per unit */
  const frame = svgEl('svg', { viewBox: '0 0 300 260', width: 600, height: 520, 'shape-rendering': 'crispEdges', class: 'bw-pirate__frame' });
  frame.setAttribute('aria-hidden', 'true');
  const back = 'M150 4 L60 260 M150 4 L240 260';
  const front = 'M150 4 L14 260 M150 4 L286 260 M62 170 L238 170';
  const truss = 'M137 40 L163 40 M125 76 L175 76 M112 112 L188 112 M101 144 L199 144';
  frame.append(
    svgEl('path', { d: back, stroke: PARK_PALETTE.k, 'stroke-width': 5, fill: 'none' }),
    svgEl('path', { d: back, stroke: PARK_PALETTE.l, 'stroke-width': 2, fill: 'none' }),
    svgEl('path', { d: truss, stroke: PARK_PALETTE.g, 'stroke-width': 1.5, fill: 'none' }),
    svgEl('path', { d: front, stroke: PARK_PALETTE.k, 'stroke-width': 7, fill: 'none' }),
    svgEl('path', { d: front, stroke: PARK_PALETTE.w, 'stroke-width': 3, fill: 'none' }),
    svgEl('rect', { x: 142, y: 0, width: 16, height: 10, fill: PARK_PALETTE.l, stroke: PARK_PALETTE.k, 'stroke-width': 2 }),
  );

  const arms = svgEl('svg', { viewBox: '0 0 120 100', width: 260, height: 211, 'shape-rendering': 'crispEdges', class: 'bw-pirate__arms' });
  arms.setAttribute('aria-hidden', 'true');
  const armPath = 'M60 0 L30 92 M60 0 L90 92';
  arms.append(
    svgEl('path', { d: armPath, stroke: PARK_PALETTE.k, 'stroke-width': 5, fill: 'none' }),
    svgEl('path', { d: armPath, stroke: PARK_PALETTE.w, 'stroke-width': 2, fill: 'none' }),
  );

  return h(
    'div',
    { class: 'bw-pirate', 'aria-hidden': 'true' },
    frame,
    h('span', { class: 'bw-pirate__swing' }, arms, h('span', { class: 'bw-pirate__hull' }, pixelSvg(PIRATE_SHIP, { scale: 3, palette: PARK_PALETTE }))),
    h('span', { class: 'bw-pirate__sign' }, h('span', {}, 'PIRATE'), h('span', {}, 'SHIP')),
  );
}
