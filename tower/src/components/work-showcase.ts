import { escapeHtml, store } from '../app';
import { config } from '../data/config';
import { type Work, works } from '../data/works';
import { now } from '../lib/clock';
import { reducedMotion } from '../lib/motion';
import { morph } from '../lib/morph';
import { placeholderArt } from '../lib/placeholder';

/**
 * The work, fullscreen. One storey fills the screen with its neighbours
 * peeking in at the sides; move sideways between the storeys that are open.
 */
export class WorkShowcase extends HTMLElement {
  #dialog!: HTMLDialogElement;
  #track!: HTMLElement;
  #frame = 0;
  #closing = false;
  /** Set while a scroll we started is still moving, so it is not mistaken for a swipe. */
  #steering = 0;
  current: number | null = null;

  connectedCallback(): void {
    this.innerHTML = `
      <dialog class="show" aria-label="The work">
        <div class="show__track"></div>
        <div class="show__bar">
          <p class="show__count" aria-live="polite"></p>
          <button type="button" class="show__nav" data-step="-1" aria-label="Previous open day">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
          </button>
          <button type="button" class="show__nav" data-step="1" aria-label="Next open day">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
          </button>
          <button type="button" class="show__close">Back to the tower</button>
        </div>
      </dialog>`;
    this.#dialog = this.querySelector('dialog')!;
    this.#track = this.querySelector('.show__track')!;

    const dismiss = () => this.dispatchEvent(new CustomEvent('showcase-dismiss', { bubbles: true }));
    // Escape would close the dialog at once; route it through the same exit as the button.
    this.#dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      dismiss();
    });

    this.#dialog.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('.show__close')) return dismiss();
      const nav = target.closest<HTMLElement>('.show__nav');
      if (nav) return this.#step(Number(nav.dataset.step));
      const answer = target.closest<HTMLElement>('.slide__answer');
      if (answer) {
        this.dispatchEvent(new CustomEvent('answer-request', { detail: { day: Number(answer.dataset.day) }, bubbles: true }));
        return;
      }
      const slide = target.closest<HTMLElement>('.slide');
      if (slide && Number(slide.dataset.day) !== this.current) this.goTo(Number(slide.dataset.day));
    });

    this.#dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') this.#step(-1);
      else if (event.key === 'ArrowRight') this.#step(1);
      else return;
      event.preventDefault();
    });

    this.#track.addEventListener('scroll', () => {
      cancelAnimationFrame(this.#frame);
      this.#frame = requestAnimationFrame(() => this.#trackCurrent());
    });
    window.addEventListener('resize', () => this.current !== null && this.#position(this.current, false));

    store.subscribe(() => this.isOpen && this.#renderActions());
  }

  get isOpen(): boolean {
    return this.#dialog.open && !this.#closing;
  }

  /** Opens on storey `day`, growing out of `from` (its door) when given. */
  show(day: number, from?: HTMLElement | null): Promise<void> {
    const t = now();
    const open = works.filter((work) => store.isOpen(work.day, t));
    this.#track.innerHTML = open.map(slideHtml).join('');
    this.#renderActions();

    const done = morph(
      () => {
        this.#dialog.showModal();
        this.#position(day, false);
        this.#setCurrent(day);
        // Start reading at the title, not at the first button.
        this.#slide(day)?.querySelector<HTMLElement>('.slide__title')?.focus({ preventScroll: true });
      },
      from,
      () => this.#hero(day),
    );
    return done;
  }

  /** Closes, shrinking the current storey back into `to` (its door) when given. */
  hide(to?: HTMLElement | null): Promise<void> {
    if (!this.isOpen) return Promise.resolve();
    const hero = this.current === null ? null : this.#hero(this.current);
    this.#track.querySelectorAll('video').forEach((video) => video.pause());
    this.current = null;
    this.#closing = true;
    return morph(
      () => {
        this.#dialog.close();
        this.#closing = false;
        to?.scrollIntoView({ block: 'center' });
        to?.focus({ preventScroll: true });
      },
      hero,
      () => to?.querySelector<HTMLElement>('.door__art'),
    );
  }

  /** Puts focus on the current storey's title. */
  focusCurrent(): void {
    if (this.current !== null) this.#slide(this.current)?.querySelector<HTMLElement>('.slide__title')?.focus({ preventScroll: true });
  }

  goTo(day: number): void {
    if (!this.#slide(day)) return;
    this.#position(day, !reducedMotion());
    this.#setCurrent(day);
  }

  #days(): number[] {
    return [...this.#track.querySelectorAll<HTMLElement>('.slide')].map((slide) => Number(slide.dataset.day));
  }

  #slide(day: number): HTMLElement | null {
    return this.#track.querySelector<HTMLElement>(`.slide[data-day="${day}"]`);
  }

  #hero(day: number): HTMLElement | null {
    return this.#slide(day)?.querySelector<HTMLElement>('.slide__hero') ?? null;
  }

  #step(by: number): void {
    const days = this.#days();
    const next = days[days.indexOf(this.current ?? -1) + by];
    if (next !== undefined) {
      this.goTo(next);
      this.#slide(next)?.querySelector<HTMLElement>('.slide__title')?.focus({ preventScroll: true });
    }
  }

  #position(day: number, smooth: boolean): void {
    const slide = this.#slide(day);
    if (!slide) return;
    const left = slide.offsetLeft - (this.#track.clientWidth - slide.offsetWidth) / 2;
    clearTimeout(this.#steering);
    this.#steering = smooth ? window.setTimeout(() => (this.#steering = 0), 900) : 0;
    this.#track.scrollTo({ left, behavior: smooth ? 'smooth' : 'instant' });
  }

  /** After a swipe or scroll, the slide nearest the middle becomes current. */
  #trackCurrent(): void {
    if (!this.isOpen || this.#steering) return;
    const middle = this.#track.scrollLeft + this.#track.clientWidth / 2;
    let nearest: { day: number; distance: number } | null = null;
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
      if (!nearest || distance < nearest.distance) nearest = { day: Number(slide.dataset.day), distance };
    }
    if (nearest && nearest.day !== this.current) this.#setCurrent(nearest.day);
  }

  #setCurrent(day: number): void {
    this.current = day;
    const days = this.#days();
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      const active = Number(slide.dataset.day) === day;
      slide.toggleAttribute('data-current', active);
      // Neighbours are visible but out of reach of Tab and screen readers.
      slide.querySelector<HTMLElement>('.slide__info')!.inert = !active;
      slide.querySelector<HTMLElement>('.slide__hero')!.setAttribute('aria-hidden', String(!active));
      const video = slide.querySelector('video');
      if (video) active && !reducedMotion() ? void video.play().catch(() => undefined) : video.pause();
    }
    this.querySelector('.show__count')!.textContent = `Day ${day} of ${config.days}`;
    const index = days.indexOf(day);
    this.querySelectorAll<HTMLButtonElement>('.show__nav').forEach((button) => {
      const step = Number(button.dataset.step);
      button.disabled = days[index + step] === undefined;
    });
    this.dispatchEvent(new CustomEvent('showcase-change', { detail: { day }, bubbles: true }));
  }

  #renderActions(): void {
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      const work = works[Number(slide.dataset.day) - 1]!;
      const answered = store.answerFor(work.questionId) !== undefined;
      slide.querySelector('.slide__actions')!.innerHTML = `
        ${work.links.map(visitLinkHtml).join('')}
        ${
          answered
            ? `<p class="slide__answered"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>Question answered</p>`
            : `<button type="button" class="button slide__answer" data-day="${work.day}">Answer day ${work.day}’s question</button>`
        }`;
    }
  }
}

function visitLinkHtml(link: Work['links'][number], index: number): string {
  return `<a class="button${index === 0 ? ' button--primary' : ''} slide__visit" href="${escapeHtml(link.href)}" target="_blank" rel="noopener">${escapeHtml(link.text)}<span class="visually-hidden"> (opens in a new tab)</span><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 14L14 6M7.5 6H14v6.5"/></svg></a>`;
}

function slideHtml(work: Work): string {
  const { media } = work;
  const hero =
    media?.type === 'video'
      ? `<video src="${escapeHtml(media.src)}" ${media.poster ? `poster="${escapeHtml(media.poster)}"` : ''} muted loop playsinline controls preload="none" aria-label="${escapeHtml(media.alt)}"></video>`
      : `<img src="${media ? escapeHtml(media.src) : placeholderArt(work.day)}" alt="${media ? escapeHtml(media.alt) : ''}" decoding="async" />`;
  return `
    <article class="slide" data-day="${work.day}" aria-labelledby="slide-${work.day}-title">
      <div class="slide__hero">${hero}</div>
      <div class="slide__info">
        <p class="slide__meta"><span class="slide__day">${work.day}</span> ${escapeHtml(work.role)}, ${escapeHtml(work.date)}</p>
        <h2 class="slide__title" id="slide-${work.day}-title" tabindex="-1">${escapeHtml(work.title)}</h2>
        <p class="slide__text">${escapeHtml(work.description)}</p>
        <ul class="slide__tags" aria-label="Tags">${work.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>
        <div class="slide__actions"></div>
      </div>
    </article>`;
}

customElements.define('work-showcase', WorkShowcase);
