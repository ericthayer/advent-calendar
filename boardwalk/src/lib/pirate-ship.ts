import { h } from './dom.js';
import { pixelSvg, svgEl } from './pixel.js';
import { PIRATE_SHIP } from './sprites-santa-cruz.js';

/**
 * Swinging pirate ship for the finale booth (it replaced the Ferris wheel).
 * The A-frame stands on the deck behind the shop, the hull full of riders
 * pendulums from the apex and clears the awning, and the sign hangs on the
 * front of the frame below the apex, like the real ride.
 * The swing is CSS, held at a gentle tilt for reduced motion.
 */
export function pirateShip(): HTMLElement {
  /* A-frame: a front pair of white truss legs and a grey back pair, 2px per unit */
  const frame = svgEl('svg', { viewBox: '0 0 220 250', width: 440, height: 500, 'shape-rendering': 'crispEdges', class: 'bw-pirate__frame' });
  frame.setAttribute('aria-hidden', 'true');
  const back = 'M110 4 L42 250 M110 4 L178 250';
  const front = 'M110 4 L18 250 M110 4 L202 250 M52 158 L168 158';
  const truss = 'M100 38 L120 38 M90 72 L130 72 M80 106 L140 106 M70 134 L150 134';
  frame.append(
    svgEl('path', { d: back, stroke: '#000', 'stroke-width': 5, fill: 'none' }),
    svgEl('path', { d: back, stroke: '#BCBCBC', 'stroke-width': 2, fill: 'none' }),
    svgEl('path', { d: truss, stroke: '#7C7C7C', 'stroke-width': 1.5, fill: 'none' }),
    svgEl('path', { d: front, stroke: '#000', 'stroke-width': 7, fill: 'none' }),
    svgEl('path', { d: front, stroke: '#FCFCFC', 'stroke-width': 3, fill: 'none' }),
    svgEl('rect', { x: 103, y: 0, width: 14, height: 10, fill: '#BCBCBC', stroke: '#000', 'stroke-width': 2 }),
  );

  const arms = svgEl('svg', { viewBox: '0 0 120 100', width: 240, height: 200, 'shape-rendering': 'crispEdges', class: 'bw-pirate__arms' });
  arms.setAttribute('aria-hidden', 'true');
  const armPath = 'M60 0 L30 92 M60 0 L90 92';
  arms.append(
    svgEl('path', { d: armPath, stroke: '#000', 'stroke-width': 5, fill: 'none' }),
    svgEl('path', { d: armPath, stroke: '#FCFCFC', 'stroke-width': 2, fill: 'none' }),
  );

  return h(
    'span',
    { class: 'bw-pirate', 'aria-hidden': 'true' },
    frame,
    h('span', { class: 'bw-pirate__swing' }, arms, h('span', { class: 'bw-pirate__hull' }, pixelSvg(PIRATE_SHIP, { scale: 5 }))),
    h('span', { class: 'bw-pirate__sign' }, h('span', {}, 'PIRATE'), h('span', {}, 'SHIP')),
  );
}
