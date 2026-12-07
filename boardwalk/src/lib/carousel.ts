import { h } from './dom.js';
import { reducedMotion } from './motion.js';
import { sfx } from './sound/sfx.js';

export type ActiveHandler = (index: number, slide: HTMLElement) => void;

/**
 * Finite, scroll-snap carousel controller. Native scrolling is the source of
 * truth; buttons and markers only request scrolls, and state settles on
 * `scrollend` (debounced `scroll` where unsupported).
 */
export class Carousel {
  #track: HTMLElement;
  #slides: HTMLElement[];
  #prev: HTMLButtonElement;
  #next: HTMLButtonElement;
  #status: HTMLElement;
  #markers: HTMLButtonElement[] = [];
  #active = -1;
  #settled = 0;
  #pending: number | null = null;
  #raf = 0;
  #debounce = 0;
  #abort = new AbortController();
  #onActive: ActiveHandler;

  constructor(root: HTMLElement, onActive: ActiveHandler) {
    const pick = <T extends HTMLElement>(sel: string): T => {
      const el = root.querySelector<T>(sel);
      if (!el) throw new Error(`Carousel missing ${sel}`);
      return el;
    };
    this.#track = pick('.bw-carousel__track');
    this.#prev = pick<HTMLButtonElement>('[data-direction="previous"]');
    this.#next = pick<HTMLButtonElement>('[data-direction="next"]');
    this.#status = pick('[role="status"]');
    this.#slides = [...this.#track.children].filter((n): n is HTMLElement => n instanceof HTMLElement);
    this.#onActive = onActive;

    const nav = pick('.bw-carousel__markers');
    this.#markers = this.#slides.map((slide, i) => {
      const btn = h('button', { type: 'button', class: 'bw-carousel__marker', 'aria-label': slide.dataset.markerName ?? `Go to slide ${i + 1}` });
      btn.addEventListener('click', () => this.#nav(i), { signal: this.#abort.signal });
      return btn;
    });
    nav.replaceChildren(...this.#markers);

    const { signal } = this.#abort;
    this.#prev.addEventListener('click', () => this.#nav(this.#base() - 1), { signal });
    this.#next.addEventListener('click', () => this.#nav(this.#base() + 1), { signal });
    this.#track.addEventListener('scroll', () => this.#onScroll(), { passive: true, signal });
    if ('onscrollend' in window) {
      this.#track.addEventListener('scrollend', () => this.#settle(), { signal });
    }
    this.#setActive(0);
    this.#syncButtons(0);
  }

  get length(): number {
    return this.#slides.length;
  }

  go(index: number): void {
    const i = Math.max(0, Math.min(this.#slides.length - 1, index));
    const slide = this.#slides[i];
    if (!slide) return;
    this.#pending = i;
    this.#setActive(i);
    const left = slide.offsetLeft + slide.offsetWidth / 2 - this.#track.clientWidth / 2;
    this.#track.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' });
    if (reducedMotion() || Math.abs(this.#track.scrollLeft - left) < 2) this.#settle();
  }

  /** A slide change the visitor asked for: tick, then go. */
  #nav(index: number): void {
    sfx('slide');
    this.go(index);
  }

  destroy(): void {
    this.#abort.abort();
    cancelAnimationFrame(this.#raf);
    clearTimeout(this.#debounce);
  }

  #base(): number {
    return this.#pending ?? this.#nearest();
  }

  #nearest(): number {
    const center = this.#track.scrollLeft + this.#track.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    this.#slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  }

  #onScroll(): void {
    if (!('onscrollend' in window)) {
      clearTimeout(this.#debounce);
      this.#debounce = globalThis.setTimeout(() => this.#settle(), 120);
    }
    if (this.#pending !== null || this.#raf) return;
    this.#raf = requestAnimationFrame(() => {
      this.#raf = 0;
      this.#setActive(this.#nearest());
    });
  }

  #settle(): void {
    this.#pending = null;
    const i = this.#nearest();
    this.#setActive(i);
    this.#syncButtons(i);
    if (i !== this.#settled) {
      this.#settled = i;
      this.#status.textContent = `Slide ${i + 1} of ${this.#slides.length}`;
    }
  }

  #syncButtons(i: number): void {
    const atStart = i === 0;
    const atEnd = i === this.#slides.length - 1;
    const focused = document.activeElement;
    this.#prev.disabled = atStart;
    this.#next.disabled = atEnd;
    if (atStart && focused === this.#prev) this.#next.focus();
    if (atEnd && focused === this.#next) this.#prev.focus();
  }

  #setActive(i: number): void {
    if (i === this.#active) return;
    this.#active = i;
    this.#slides.forEach((s, n) => s.toggleAttribute('data-active', n === i));
    this.#markers.forEach((m, n) => m.setAttribute('aria-current', String(n === i)));
    const slide = this.#slides[i];
    if (slide) this.#onActive(i, slide);
  }
}
