import { gsap } from 'gsap';
import type { DayEntry } from '../data/days.js';
import { emit, h, pad2 } from '../lib/dom.js';
import { quizPref } from '../lib/quiz-pref.js';
import { reducedMotion } from '../lib/motion.js';
import { pixelSvg } from '../lib/pixel.js';
import { BOARDWALK_PALETTE } from '../lib/boardwalk-palette.js';
import { ICONS } from '../lib/booth-art.js';
import { PARK_PALETTE } from '../lib/park-palette.js';
import { LOCK, STAR } from '../lib/sprites.js';
import { daysUntil } from '../lib/time.js';
import { sfx } from '../lib/sound/sfx.js';

export interface BoothState {
  open: boolean;
  answered: boolean;
  seen: boolean;
  today: boolean;
}

export interface ActivateDetail {
  day: number;
}

/** One calendar door: a shop, snack stand, game, arcade, ride or tent. */
export class BwBooth extends HTMLElement {
  entry!: DayEntry;
  #button!: HTMLButtonElement;
  #screen!: HTMLElement;
  #shutter!: HTMLElement;
  #prize!: HTMLElement;
  #flag!: HTMLElement;
  #bubble!: HTMLElement;
  #state: BoothState | null = null;

  get button(): HTMLButtonElement {
    return this.#button;
  }
  /** Shared-element source for the fullscreen showcase transition. */
  get screen(): HTMLElement {
    return this.#screen;
  }
  get day(): number {
    return this.entry.day;
  }

  connectedCallback(): void {
    if (this.#button) return;
    const e = this.entry;
    const dd = pad2(e.day);
    this.dataset.kind = e.kind;
    this.style.setProperty('--booth-accent', e.color);
    // Calendar-order cells in the venue merchandise strip, 22 art pixels at 2×.
    this.style.setProperty('--display-x', `${(1 - e.day) * 44}px`);

    this.#screen = h(
      'span',
      { class: 'bw-booth__screen', 'aria-hidden': 'true' },
      h('span', { class: 'bw-booth__glyph' }, e.glyph),
      h('span', { class: 'bw-booth__mini' }, e.title),
    );
    this.#shutter = h(
      'span',
      { class: 'bw-booth__shutter', 'aria-hidden': 'true' },
      pixelSvg(LOCK, { scale: 1.5, palette: PARK_PALETTE }),
      h('span', { class: 'bw-booth__shutter-label' }, `DAY ${dd}`),
    );
    this.#prize = h('span', { class: 'bw-booth__prize', 'aria-hidden': 'true' }, pixelSvg(ICONS[e.kind], { scale: 2, palette: BOARDWALK_PALETTE }));
    this.#flag = h('span', { class: 'bw-booth__flag', 'aria-hidden': 'true' });
    this.#bubble = h('span', { class: 'bw-booth__bubble', 'aria-hidden': 'true' }, 'ENTER ▶');

    this.#button = h(
      'button',
      { type: 'button', class: 'bw-booth__hit', 'data-day': e.day },
      this.#prize,
      h(
        'span',
        { class: 'bw-booth__sign' },
        h('span', { class: 'bw-booth__date' }, `DEC ${dd}`),
        h('span', { class: 'bw-booth__venue' }, e.venue),
      ),
      h('span', { class: 'bw-booth__window' }, this.#screen, this.#shutter),
      h('span', { class: 'bw-booth__badge', 'aria-hidden': 'true' }, pixelSvg(STAR, { scale: 1, palette: PARK_PALETTE })),
      this.#flag,
      this.#bubble,
    );
    this.#button.addEventListener('click', () => emit<ActivateDetail>(this, 'bw:activate', { day: e.day }));

    this.append(this.#button);
  }

  /** Applies state; resolves after the shutter animation when a door opens. */
  update(state: BoothState, animate = false): Promise<void> {
    const prev = this.#state;
    this.#state = state;
    const e = this.entry;
    this.toggleAttribute('open', state.open);
    this.toggleAttribute('answered', state.answered);
    this.toggleAttribute('today', state.today);

    const flag = state.today ? 'TODAY' : state.open && !state.seen ? 'NEW' : '';
    this.#flag.textContent = flag;
    this.#flag.hidden = !flag;
    this.#bubble.textContent = state.open || !quizPref.on ? 'ENTER ▶' : 'QUIZ ? ▶';

    const wait = daysUntil(e.day);
    const status = state.open
      ? state.seen ? 'Open, visited' : 'Open'
      : `Locked, opens in ${wait} ${wait === 1 ? 'day' : 'days'}. ${quizPref.on ? 'Answer a Laws of UX question to enter early' : 'Enter early'}`;
    this.#button.setAttribute(
      'aria-label',
      `December ${e.day}: ${e.venue}, ${e.title}. ${status}.${state.answered ? ' Trivia answered.' : ''}`,
    );

    const opening = animate && state.open && prev !== null && !prev.open;
    if (!opening || reducedMotion()) {
      gsap.set(this.#shutter, { yPercent: state.open ? -100 : 0 });
      return Promise.resolve();
    }
    sfx('door');
    return new Promise((resolve) => {
      gsap
        .timeline({ onComplete: resolve })
        .to(this.#button, { x: -3, duration: 0.05, repeat: 5, yoyo: true, ease: 'steps(1)' })
        .set(this.#button, { x: 0 })
        .to(this.#shutter, { yPercent: -100, duration: 0.6, ease: 'steps(8)' })
        .to(this.#prize, { y: -18, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }, '-=0.2');
    });
  }
}

customElements.define('bw-booth', BwBooth);

declare global {
  interface HTMLElementTagNameMap {
    'bw-booth': BwBooth;
  }
  interface HTMLElementEventMap {
    'bw:activate': CustomEvent<ActivateDetail>;
  }
}
