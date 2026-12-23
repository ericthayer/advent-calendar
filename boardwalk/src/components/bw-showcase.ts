import { gsap } from 'gsap';
import { config } from '../config.js';
import { DAYS, type DayEntry, type Slide } from '../data/days.js';
import { Carousel } from '../lib/carousel.js';
import { listenButton, stopListening } from '../lib/listen.js';
import { emit, h, pad2 } from '../lib/dom.js';
import { reducedMotion, viewTransition } from '../lib/motion.js';
import { quizSwitch } from '../lib/quiz-switch.js';
import { store } from '../lib/store.js';
import { sfx } from '../lib/sound/sfx.js';

const HERO = 'bw-hero';

/** One-word label for narrow showcases ("Visit univia.help" → "Visit"). */
function shortLabel(label: string): string {
  if (/^visit\b/i.test(label)) return 'Visit';
  if (/^open\b/i.test(label)) return 'Open';
  if (/github/i.test(label)) return 'GitHub';
  return label;
}

/** Fullscreen "top shelf" showcase that morphs out of the booth screen. */
export class BwShowcase extends HTMLElement {
  #dialog!: HTMLDialogElement;
  #stage: HTMLElement | null = null;
  #title: HTMLElement | null = null;
  #bonus: HTMLElement | null = null;
  #tags: HTMLElement | null = null;
  #source: HTMLElement | null = null;
  #returnFocus: HTMLElement | null = null;
  #carousel: Carousel | null = null;
  #tiltAbort: AbortController | null = null;
  #renderAbort: AbortController | null = null;
  #day = 0;

  connectedCallback(): void {
    if (this.#dialog) return;
    this.#dialog = h('dialog', { class: 'bw-showcase', 'aria-labelledby': 'bw-showcase-title' });
    this.#dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      void this.close();
    });
    this.append(this.#dialog);
  }

  get isOpen(): boolean {
    return this.#dialog.open;
  }

  async open(day: number, source: HTMLElement, returnFocus: HTMLElement): Promise<void> {
    const entry = DAYS[day - 1];
    if (!entry) return;
    this.#day = day;
    this.#source = source;
    this.#returnFocus = returnFocus;
    this.#render(entry);
    const stage = this.#stage;
    if (!stage) return;

    source.style.viewTransitionName = HERO;
    sfx('open');
    await viewTransition(() => {
      source.style.viewTransitionName = '';
      stage.style.viewTransitionName = HERO;
      this.#dialog.showModal();
    });
    stage.style.viewTransitionName = '';
    source.style.viewTransitionName = '';
    this.#title?.focus();
    // Keyboard users can only scroll an overflowing tag row if it takes focus.
    const tags = this.#tags;
    if (tags) tags.tabIndex = tags.scrollWidth > tags.clientWidth + 1 ? 0 : -1;
    if (!reducedMotion()) {
      gsap.from(this.#dialog.querySelectorAll('.bw-showcase__meta > *, .bw-showcase__tags li'), {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: 'power2.out',
      });
    }
  }

  async close(): Promise<void> {
    stopListening();
    if (!this.#dialog.open) return;
    sfx('close');
    const stage = this.#stage;
    const source = this.#source;
    if (stage) stage.style.viewTransitionName = HERO;
    await viewTransition(() => {
      if (stage) stage.style.viewTransitionName = '';
      this.#dialog.close();
      if (source) source.style.viewTransitionName = HERO;
    });
    if (source) source.style.viewTransitionName = '';
    this.#carousel?.destroy();
    this.#tiltAbort?.abort();
    this.#returnFocus?.focus({ preventScroll: true });
    emit(this, 'bw:showcase-closed', { day: this.#day });
  }

  /** Re-renders the bonus control after a trivia answer. */
  refreshBonus(): void {
    if (this.#bonus) this.#bonus.replaceWith(this.#bonusControl());
  }

  #bonusControl(): HTMLElement {
    const count = `${store.answeredCount}/${config.days}`;
    const el = store.isAnswered(this.#day)
      ? h('span', { class: 'bw-showcase__answered' }, '★ ', h('span', { class: 'bw-showcase__long' }, 'Answered · '), count)
      : h(
          'button',
          {
            type: 'button',
            class: 'nes-btn bw-showcase__bonus quiz-only',
            'aria-label': `Bonus question, ${store.answeredCount} of ${config.days} answered`,
            onclick: () => emit(this, 'bw:bonus', { day: this.#day }),
          },
          '★ ',
          h('span', { class: 'bw-showcase__long' }, 'Bonus question · '),
          h('span', { class: 'bw-showcase__short', 'aria-hidden': 'true' }, 'Bonus'),
          h('span', { class: 'bw-showcase__count' }, count),
        );
    this.#bonus = el;
    return el;
  }

  #render(e: DayEntry): void {
    this.#carousel?.destroy();
    this.#tiltAbort?.abort();
    this.#renderAbort?.abort();
    this.#renderAbort = new AbortController();
    this.#dialog.style.setProperty('--project', e.color);

    this.#title = h('h2', { id: 'bw-showcase-title', class: 'bw-showcase__title', tabindex: -1 }, e.title);
    this.#tags = h('ul', { class: 'bw-showcase__tags', 'aria-label': 'Tools and topics' }, ...e.tags.map((t) => h('li', {}, t)));
    const head = h(
      'header',
      { class: 'bw-showcase__head' },
      h(
        'div',
        { class: 'bw-showcase__meta' },
        h('p', { class: 'bw-showcase__eyebrow' }, `DEC ${pad2(e.day)} · ${e.venue}`),
        this.#title,
        h('p', { class: 'bw-showcase__tagline' }, e.tagline),
        this.#tags,
        h('p', { class: 'bw-showcase__role' }, h('span', { class: 'visually-hidden' }, 'Role: '), e.role),
      ),
      h(
        'div',
        { class: 'bw-showcase__actions' },
        quizSwitch('bw-showcase__quiz', this.#renderAbort.signal),
        this.#bonusControl(),
        h(
          'button',
          { type: 'button', class: 'nes-btn bw-showcase__close', 'aria-label': 'Close and return to the boardwalk', onclick: () => void this.close() },
          h('span', { 'aria-hidden': 'true' }, '✕'),
          h('span', { class: 'bw-showcase__close-label', 'aria-hidden': 'true' }, ' Boardwalk'),
        ),
      ),
    );

    const slides = e.slides.map((s, i) => this.#slide(e, s, i));
    this.#stage = h(
      'section',
      { class: 'bw-showcase__stage', 'aria-roledescription': 'carousel', 'aria-label': `${e.title} highlights` },
      h(
        'div',
        { class: 'bw-carousel__controls' },
        h('button', { type: 'button', class: 'nes-btn bw-carousel__btn', 'data-direction': 'previous', 'aria-label': 'Previous slide' }, '◀'),
        h('button', { type: 'button', class: 'nes-btn bw-carousel__btn', 'data-direction': 'next', 'aria-label': 'Next slide' }, '▶'),
      ),
      h('div', { class: 'bw-carousel__track', tabindex: 0, role: 'group', 'aria-label': 'Slides' }, ...slides),
      h('p', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite' }),
      h('nav', { class: 'bw-carousel__markers', 'aria-label': 'Choose a slide' }),
    );

    const foot = h(
      'footer',
      { class: 'bw-showcase__foot' },
      ...[...(e.link ? [e.link, ...(e.extraLinks ?? [])] : []), ...(e.repo ? [e.repo] : [])].map((link, i) =>
        h(
          'a',
          { class: i === 0 ? 'nes-btn nes-btn--primary' : 'nes-btn', href: link.href, target: '_blank', rel: 'noopener' },
          h('span', {}, h('span', { class: 'bw-label-full' }, link.label), h('span', { class: 'bw-label-short', 'aria-hidden': 'true' }, shortLabel(link.label))),
          h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'),
          ' ↗',
        ),
      ),
      e.audio ? listenButton(e.audio, 'nes-btn') : null,
      h('p', { class: 'bw-showcase__hint' }, '◀ ▶ browse · ESC back to the boardwalk'),
    );

    this.#dialog.replaceChildren(h('div', { class: 'bw-showcase__glow', 'aria-hidden': 'true' }), head, this.#stage, foot);
    this.#carousel = new Carousel(this.#stage, (_i, slide) => this.#bindTilt(slide));
  }

  #slide(e: DayEntry, s: Slide, i: number): HTMLElement {
    const n = e.slides.length;
    return h(
      'div',
      { class: 'bw-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${n}`, 'data-marker-name': `Go to slide ${i + 1}: ${s.heading}` },
      h(
        'div',
        { class: 'bw-slide__card' },
        s.image ? h('img', { class: 'bw-slide__img', src: s.image.src, alt: s.image.alt, loading: 'lazy', decoding: 'async' }) : null,
        // The glyph stands in for missing art; over a screenshot it hides the page.
        s.image ? null : h('span', { class: 'bw-slide__glyph', 'aria-hidden': 'true' }, e.glyph),
        h('span', { class: 'bw-slide__count', 'aria-hidden': 'true' }, `${pad2(i + 1)}/${pad2(n)}`),
        h('div', { class: 'bw-slide__copy' }, h('h3', { class: 'bw-slide__heading' }, s.heading), h('p', { class: 'bw-slide__body' }, s.body)),
        h('span', { class: 'bw-slide__glare', 'aria-hidden': 'true' }),
      ),
    );
  }

  /** Apple TV–style lift: the focused card tilts toward a mouse pointer. */
  #bindTilt(slide: HTMLElement): void {
    this.#tiltAbort?.abort();
    if (reducedMotion()) return;
    const card = slide.querySelector<HTMLElement>('.bw-slide__card');
    if (!card) return;
    this.#tiltAbort = new AbortController();
    const { signal } = this.#tiltAbort;
    const reset = (): void => {
      gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.5, ease: 'power3.out' });
    };
    card.addEventListener(
      'pointermove',
      (ev) => {
        if (ev.pointerType !== 'mouse') return;
        const r = card.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width;
        const y = (ev.clientY - r.top) / r.height;
        card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
        gsap.to(card, { rotationY: (x - 0.5) * 10, rotationX: (0.5 - y) * 8, transformPerspective: 1000, duration: 0.4, ease: 'power2.out' });
      },
      { signal },
    );
    card.addEventListener('pointerleave', reset, { signal });
    signal.addEventListener('abort', reset);
  }
}

customElements.define('bw-showcase', BwShowcase);

declare global {
  interface HTMLElementTagNameMap {
    'bw-showcase': BwShowcase;
  }
  interface HTMLElementEventMap {
    'bw:bonus': CustomEvent<{ day: number }>;
    'bw:showcase-closed': CustomEvent<{ day: number }>;
  }
}
