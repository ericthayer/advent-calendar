import { h } from './dom.js';
import { pixelSvg, svgEl } from './pixel.js';
import { PIRATE_SHIP } from './sprites-santa-cruz.js';

/**
 * Swinging pirate ship for the finale booth (it replaced the Ferris wheel):
 * a white A-frame, and a hull that pendulums from the apex on two arms.
 * The swing is CSS, held at a gentle tilt for reduced motion.
 */
export function pirateShip(): HTMLElement {
  const frame = svgEl('svg', { viewBox: '0 0 120 132', width: 264, height: 290, 'shape-rendering': 'crispEdges', class: 'bw-pirate__frame' });
  frame.setAttribute('aria-hidden', 'true');
  const legs = 'M60 8 L16 132 M60 8 L104 132 M30 92 L90 92';
  frame.append(
    svgEl('path', { d: legs, stroke: '#000', 'stroke-width': 7, fill: 'none' }),
    svgEl('path', { d: legs, stroke: '#FCFCFC', 'stroke-width': 3, fill: 'none' }),
    svgEl('rect', { x: 54, y: 2, width: 12, height: 12, fill: '#F8B800', stroke: '#000', 'stroke-width': 2 }),
  );

  const arms = svgEl('svg', { viewBox: '0 0 120 100', width: 264, height: 220, 'shape-rendering': 'crispEdges', class: 'bw-pirate__arms' });
  arms.setAttribute('aria-hidden', 'true');
  const armPath = 'M60 0 L36 92 M60 0 L84 92';
  arms.append(
    svgEl('path', { d: armPath, stroke: '#000', 'stroke-width': 6, fill: 'none' }),
    svgEl('path', { d: armPath, stroke: '#BCBCBC', 'stroke-width': 2, fill: 'none' }),
  );

  return h(
    'span',
    { class: 'bw-pirate', 'aria-hidden': 'true' },
    frame,
    h('span', { class: 'bw-pirate__swing' }, arms, h('span', { class: 'bw-pirate__hull' }, pixelSvg(PIRATE_SHIP, { scale: 4 }))),
    h('span', { class: 'bw-pirate__sign' }, 'PIRATE SHIP'),
  );
}
