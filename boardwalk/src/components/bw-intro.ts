import { gsap } from 'gsap';
import { config } from '../config.js';
import { giantDipper } from '../lib/dipper.js';
import { h } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { pixelSvg } from '../lib/pixel.js';
import { PARK_PALETTE } from '../lib/park-palette.js';
import { CLOUD } from '../lib/sprites.js';
import { SKATE_CYCLE, skaterFrame } from '../lib/skater.js';
import { CLIENT, LIGHTHOUSE } from '../lib/sprites-santa-cruz.js';

const SEEN_KEY = 'bw26:intro';
const TYPE_MS = 22;
const LINE_PAUSE_MS = 300;

/** Each line types out in turn; the full story is also in the DOM for screen readers. */
const STORY: readonly string[] = [
  `Santa Cruz, December ${config.year}.`,
  `Eric’s client is waiting at the end of the boardwalk.`,
  `${config.days} booths stand in the way. One opens each midnight, or answer a Laws of UX question to skate in early.`,
  `Grab your board, Eric. Don’t keep the client waiting!`,
];

/**
 * Title screen that sets the scene, then irises into the game. Shown once per
 * browser session (force it with `?intro`). Skippable with the Skip button or
 * Escape; reduced motion shows the whole scene and story at once.
 */
export class BwIntro extends HTMLElement {
  #dialog!: HTMLDialogElement;
  #typed!: HTMLElement;
  #skater!: HTMLElement;
  #frames: HTMLSpanElement[] = [];
  #start!: HTMLButtonElement;
  #timeline: gsap.core.Timeline | null = null;
  #done: (() => void) | null = null;
  #leaving = false;

  /** First load of the session, or `?intro` in the URL. */
  static shouldShow(): boolean {
    if (new URLSearchParams(location.search).has('intro')) return true;
    try {
      return sessionStorage.getItem(SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  }

  connectedCallback(): void {
    if (this.#dialog) return;
    this.#frames = SKATE_CYCLE.map((pose, i) => skaterFrame(pose, i === 0 ? '' : 'is-off'));
    this.#skater = h('span', { class: 'bw-intro__skater' }, h('span', { class: 'bw-intro__tag' }, config.player.tag), ...this.#frames);
    this.#typed = h('p', { class: 'bw-intro__typed', 'aria-hidden': 'true' });
    this.#start = h('button', { type: 'button', class: 'nes-btn nes-btn--primary bw-intro__start', autofocus: true }, 'Press start ▶');

    const scene = h(
      'div',
      { class: 'bw-intro__scene', 'aria-hidden': 'true' },
      h('span', { class: 'bw-intro__cloud' }, pixelSvg(CLOUD, { scale: 2.5, palette: PARK_PALETTE })),
      h('span', { class: 'bw-intro__cloud bw-intro__cloud--2' }, pixelSvg(CLOUD, { scale: 2, palette: PARK_PALETTE })),
      h('span', { class: 'bw-intro__light' }, pixelSvg(LIGHTHOUSE, { scale: 2, palette: PARK_PALETTE })),
      h('span', { class: 'bw-intro__dipper' }, giantDipper(3).el),
      h('span', { class: 'bw-intro__deck' }),
      h('span', { class: 'bw-intro__client' }, h('span', { class: 'bw-intro__ask' }, '?'), pixelSvg(CLIENT, { scale: 2, palette: PARK_PALETTE })),
      this.#skater,
    );

    this.#dialog = h(
      'dialog',
      { class: 'bw-intro', 'aria-labelledby': 'bw-intro-title', 'aria-describedby': 'bw-intro-story' },
      scene,
      h(
        'header',
        { class: 'bw-intro__head' },
        h('h2', { id: 'bw-intro-title', class: 'bw-intro__title' }, config.title),
        h('p', { class: 'bw-intro__sub' }, 'A year in design + code'),
      ),
      h(
        'div',
        { class: 'bw-intro__box nes-box' },
        h('p', { id: 'bw-intro-story', class: 'visually-hidden' }, STORY.join(' ')),
        this.#typed,
        h(
          'div',
          { class: 'bw-intro__actions' },
          h('button', { type: 'button', class: 'nes-btn nes-btn--small', onclick: () => this.#finish(false) }, 'Skip intro'),
          this.#start,
        ),
      ),
    );
    this.#start.addEventListener('click', () => this.#finish(true));
    this.#dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      this.#finish(false);
    });
    this.append(this.#dialog);
  }

  /** Opens the title screen. Resolves once the game is showing. */
  play(): Promise<void> {
    return new Promise((resolve) => {
      this.#done = resolve;
      this.#dialog.showModal();
      this.#start.focus();
      if (reducedMotion()) {
        this.#typed.textContent = STORY.join('\n');
        this.#dialog.dataset.ready = '';
        return;
      }
      this.#animateIn();
    });
  }

  #animateIn(): void {
    const tl = gsap.timeline();
    this.#timeline = tl;
    tl.from('.bw-intro__title', { y: -60, opacity: 0, duration: 0.6, ease: 'steps(6)' })
      .from('.bw-intro__sub', { opacity: 0, duration: 0.3, ease: 'steps(3)' })
      .fromTo(this.#skater, { left: '-12%' }, { left: '28%', duration: 1.6, ease: 'power1.out', onUpdate: () => this.#stride(tl.time()) }, 0.2)
      .add(() => this.#show(0));
    let at = 1.2;
    STORY.forEach((line, i) => {
      const start = at;
      const chars = { n: 0 };
      tl.to(
        chars,
        {
          n: line.length,
          duration: (line.length * TYPE_MS) / 1000,
          ease: 'none',
          onUpdate: () => this.#type(i, line.slice(0, Math.round(chars.n))),
        },
        start,
      );
      at = start + (line.length * TYPE_MS + LINE_PAUSE_MS) / 1000;
    });
    tl.add(() => {
      this.#dialog.dataset.ready = '';
    }, at);
  }

  #type(index: number, text: string): void {
    this.#typed.textContent = [...STORY.slice(0, index), text].join('\n');
  }

  #stride(t: number): void {
    this.#show(Math.floor(t / 0.15) % this.#frames.length);
  }

  #show(i: number): void {
    this.#frames.forEach((f, n) => f.classList.toggle('is-off', n !== i));
  }

  /** `go`: skate off and iris out. Otherwise close straight away. */
  async #finish(go: boolean): Promise<void> {
    if (this.#leaving) return;
    this.#leaving = true;
    this.#timeline?.kill();
    if (go && !reducedMotion()) {
      this.#typed.textContent = STORY.join('\n');
      await gsap
        .timeline()
        .to(this.#skater, { y: -30, duration: 0.18, ease: 'power2.out' })
        .to(this.#skater, { y: 0, duration: 0.22, ease: 'bounce.out' })
        .to(this.#skater, { left: '110%', duration: 0.7, ease: 'power2.in', onUpdate: () => this.#stride(performance.now() / 1000) }, 0.1)
        .fromTo(
          this.#dialog,
          { clipPath: 'circle(150% at 50% 60%)' },
          { clipPath: 'circle(0% at 50% 60%)', duration: 0.7, ease: 'steps(10)' },
          0.45,
        );
    }
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* storage blocked: the intro shows again next load */
    }
    this.#dialog.close();
    this.#done?.();
    this.#done = null;
  }
}

customElements.define('bw-intro', BwIntro);

declare global {
  interface HTMLElementTagNameMap {
    'bw-intro': BwIntro;
  }
}
