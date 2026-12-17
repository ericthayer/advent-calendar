import { creditsFor } from './credits/content.js';
import { defineCreditsDialog } from './credits/element.js';
import { h } from './dom.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Pixel "i" for narrow headers, where the word does not fit. */
function infoIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'bw-credits__icon');
  svg.setAttribute('viewBox', '0 0 10 10');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', 'M4 1h2v2H4zM3 4h3v4h1v1H3V8h1V5H3z');
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
}

/**
 * A button that opens the credits dialog. The HUD places one; phones under 420px
 * place a second in the controls bar, like the Sound switch.
 */
export function creditsButton(className = ''): HTMLButtonElement {
  return h(
    'button',
    {
      type: 'button',
      class: `nes-btn nes-btn--small bw-credits ${className}`.trim(),
      'aria-label': 'Credits and contact',
      'data-credits-open': '',
    },
    infoIcon(),
    h('span', { class: 'bw-credits__label', 'aria-hidden': 'true' }, 'Credits'),
  );
}

/** The <credits-dialog>, dressed as an NES text box. Words live in shared/credits/. */
export function creditsDialog(): HTMLElement {
  defineCreditsDialog();
  const dialog = h('credits-dialog', {
    'dialog-class': 'nes-box',
    'button-class': 'nes-btn nes-btn--small',
    'primary-class': 'nes-btn--primary',
    'close-class': 'nes-btn nes-btn--small',
  });
  dialog.content = creditsFor('boardwalk');
  return dialog;
}
