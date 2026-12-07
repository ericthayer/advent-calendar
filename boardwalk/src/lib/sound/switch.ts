import { h } from '../dom.js';
import { soundPref } from './pref.js';
import { sfx } from './sfx.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Pixel speaker for narrow headers: sound waves when on, an X when off. */
function speaker(): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'bw-sound__icon');
  svg.setAttribute('viewBox', '0 0 12 10');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  const paths: ReadonlyArray<[string, string]> = [
    ['', 'M0 3h2v4H0zM2 3h1v4H2zM3 2h1v6H3zM4 1h1v8H4zM5 0h1v10H5z'],
    ['bw-sound__waves', 'M7 4h1v2H7zM8 2h1v1H8zM8 7h1v1H8zM9 3h1v4H9zM10 1h1v1h-1zM10 8h1v1h-1zM11 2h1v6h-1z'],
    ['bw-sound__mute', 'M7 2h1v1H7zM8 3h1v1H8zM9 4h1v2H9zM10 3h1v1h-1zM11 2h1v1h-1zM8 6h1v1H8zM7 7h1v1H7zM10 6h1v1h-1zM11 7h1v1h-1z'],
  ];
  for (const [cls, d] of paths) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'currentColor');
    if (cls) path.setAttribute('class', cls);
    svg.append(path);
  }
  return svg;
}

/**
 * The header's Sound switch, built like the Quiz switch: the ON/OFF word and
 * the pressed look carry the state, not color alone. Turning sound on plays a
 * short blip so the visitor hears what they chose. Narrow headers show a
 * pixel speaker in place of the words; its waves or X carry the state there.
 */
export function soundSwitch(className = ''): HTMLButtonElement {
  const state = h('span', { class: 'bw-quiz__state', 'aria-hidden': 'true' });
  const button = h(
    'button',
    {
      type: 'button',
      class: `nes-btn nes-btn--small bw-quiz bw-sound ${className}`.trim(),
      role: 'switch',
      'aria-label': 'Sound effects',
      title: 'Chiptune sound effects. Off by default.',
      onclick: () => {
        soundPref.set(!soundPref.on);
        // Played inside the click, the gesture that lets audio start.
        sfx('toggle');
      },
    },
    speaker(),
    h('span', { class: 'bw-sound__label', 'aria-hidden': 'true' }, 'Sound ', state),
  );
  const paint = (on: boolean): void => {
    button.setAttribute('aria-checked', String(on));
    state.textContent = on ? 'ON' : 'OFF';
  };
  paint(soundPref.on);
  soundPref.subscribe(paint);
  return button;
}
