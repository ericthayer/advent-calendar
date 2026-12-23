import { escapeHtml, quizPref, store } from '../app';
import { config } from '../data/config';
import { type Work, works } from '../data/works';
import { now } from '../lib/clock';
import { reducedMotion } from '../lib/motion';
import { listenHtml, stopListening, toggleListen } from '../lib/listen';
import { morph } from '../lib/morph';
import { reelHtml } from './work-reel';

/**
 * The work, fullscreen. One storey fills the screen with its neighbours
 * peeking in at the sides. Swiping moves between the storeys that are open;
 * the arrows (buttons and keys) always step to the adjacent day, and when that
 * day is still sealed they ask the page to unseal it with `showcase-sealed`.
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
          <button type="button" class="show__nav" data-step="-1" aria-label="Previous day">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
          </button>
          <button type="button" class="show__nav" data-step="1" aria-label="Next day">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
          </button>
          <button type="button" class="show__close">${labelHtml('Back to the tower', 'Back')}</button>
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
      const listen = target.closest<HTMLElement>('[data-listen]');
      if (listen) return toggleListen(listen);
      if (target.closest('[data-quiz-toggle]')) return quizPref.set(!quizPref.on);
      const more = target.closest<HTMLButtonElement>('.slide__more');
      if (more) return toggleMore(more);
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
    window.addEventListener('resize', () => {
      if (this.current === null) return;
      this.#position(this.current, false);
      this.#measure();
    });
    void document.fonts?.ready.then(() => this.isOpen && this.#measure());

    store.subscribe(() => this.isOpen && this.#sync());
    quizPref.subscribe((on) =>
      this.#track.querySelectorAll('[data-quiz-toggle]').forEach((toggle) => toggle.setAttribute('aria-checked', String(on))),
    );
  }

  get isOpen(): boolean {
    return this.#dialog.open && !this.#closing;
  }

  /** Opens on storey `day`, growing out of `from` (its door) when given. */
  show(day: number, from?: HTMLElement | null): Promise<void> {
    const t = now();
    this.#track.innerHTML = this.#openWorks(t).map(slideHtml).join('');
    this.#renderActions();

    const done = morph(
      () => {
        this.#dialog.showModal();
        this.#position(day, false);
        this.#setCurrent(day);
        this.#measure();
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
    stopListening();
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
    if (!this.#slide(day)) this.#sync();
    if (!this.#slide(day)) return;
    this.#position(day, !reducedMotion());
    this.#setCurrent(day);
  }

  #openWorks(t = now()): Work[] {
    return works.filter((work) => store.isOpen(work.day, t));
  }

  /** Adds slides for storeys opened since the showcase did, keeping the current one in place. */
  #sync(): void {
    let added = false;
    for (const work of this.#openWorks()) {
      if (this.#slide(work.day)) continue;
      const after = this.#days().find((day) => day > work.day);
      const template = document.createElement('template');
      template.innerHTML = slideHtml(work);
      this.#track.insertBefore(template.content, after === undefined ? null : this.#slide(after));
      added = true;
    }
    this.#renderActions();
    if (added) this.#measure();
    if (added && this.current !== null) {
      this.#position(this.current, false);
      this.#setCurrent(this.current);
    }
  }

  /**
   * Offers Read more where it would show something: a description cut at two
   * lines, or tags (hidden until opened). Only short screens draw the button.
   */
  #measure(): void {
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      if (slide.hasAttribute('data-expanded')) continue;
      const text = slide.querySelector<HTMLElement>('.slide__text')!;
      const cut = text.scrollHeight - text.clientHeight > 1;
      const tags = slide.querySelector('.slide__tags li') !== null;
      slide.toggleAttribute('data-more', cut || tags);
    }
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

  /** Steps to the adjacent day, never past a sealed one: that one is handed to the page to unseal. */
  #step(by: number): void {
    if (this.current === null) return;
    const next = this.current + by;
    if (next < 1 || next > config.days) return;
    if (!this.#slide(next)) {
      this.dispatchEvent(new CustomEvent('showcase-sealed', { detail: { day: next }, bubbles: true }));
      return;
    }
    this.goTo(next);
    this.focusCurrent();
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
    if (day !== this.current) stopListening();
    this.current = day;
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      const active = Number(slide.dataset.day) === day;
      slide.toggleAttribute('data-current', active);
      // Neighbours are visible but out of reach of Tab and screen readers.
      slide.querySelector<HTMLElement>('.slide__info')!.inert = !active;
      slide.querySelector<HTMLElement>('.slide__hero')!.setAttribute('aria-hidden', String(!active));
      const video = slide.querySelector<HTMLVideoElement>('.reel__frame[data-active] video');
      if (video) active && !reducedMotion() ? void video.play().catch(() => undefined) : video.pause();
    }
    this.querySelector('.show__count')!.textContent = `Day ${day} of ${config.days}`;
    this.querySelectorAll<HTMLButtonElement>('.show__nav').forEach((button) => {
      const next = day + Number(button.dataset.step);
      button.disabled = next < 1 || next > config.days;
    });
    this.dispatchEvent(new CustomEvent('showcase-change', { detail: { day }, bubbles: true }));
  }

  #renderActions(): void {
    for (const slide of this.#track.querySelectorAll<HTMLElement>('.slide')) {
      const work = works[Number(slide.dataset.day) - 1]!;
      const answered = store.answerFor(work.questionId) !== undefined;
      // Two rows: where to go (links, listen), then the quiz (answer, switch).
      slide.querySelector('.slide__actions')!.innerHTML = `
        <div class="slide__links">
          ${work.links.map(visitLinkHtml).join('')}
          ${work.audio ? listenHtml(work.audio, 'button slide__visit', escapeHtml, labelHtml('Listen to summary', 'Listen')) : ''}
        </div>
        <div class="slide__quiz-row">
          ${
            answered
              ? `<p class="slide__answered"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>${labelHtml('Question answered', 'Answered')}</p>`
              : `<button type="button" class="button slide__answer quiz-only" data-day="${work.day}">${labelHtml(`Answer day ${work.day}’s question`, 'Answer')}</button>`
          }
          ${quizSwitchHtml(work.day)}
        </div>`;
    }
  }
}

/** Opens or closes the rest of a description (and its tags) on short screens. */
function toggleMore(button: HTMLButtonElement): void {
  const slide = button.closest<HTMLElement>('.slide')!;
  const open = !slide.hasAttribute('data-expanded');
  slide.toggleAttribute('data-expanded', open);
  button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? 'Show less' : 'Read more';
}

/** The same quiz switch as on the tower, so it can be found without leaving the work. */
function quizSwitchHtml(day: number): string {
  return `<button type="button" class="switch slide__quiz" role="switch" aria-checked="${quizPref.on}" aria-describedby="slide-${day}-quiz-note" data-quiz-toggle><span class="switch__track" aria-hidden="true"></span>${labelHtml('Laws of UX quiz', 'Quiz')}</button><span class="visually-hidden" id="slide-${day}-quiz-note">Off: sealed doors open early without a question.</span>`;
}

/**
 * Words that shrink with the room: the long form is the accessible name and shows
 * when the actions have space; narrow actions show the short form (showcase.css).
 */
function labelHtml(full: string, short: string): string {
  return `<span class="lbl-full">${escapeHtml(full)}</span><span class="lbl-short" aria-hidden="true">${escapeHtml(short)}</span>`;
}

/** One-word link labels for narrow actions ("Visit Univia" → "Visit"). */
function shortLinkLabel(text: string): string {
  if (/^visit\b/i.test(text)) return 'Visit';
  if (/github/i.test(text)) return 'GitHub';
  return text;
}

function visitLinkHtml(link: Work['links'][number], index: number): string {
  return `<a class="button${index === 0 ? ' button--primary' : ''} slide__visit" href="${escapeHtml(link.href)}" target="_blank" rel="noopener">${labelHtml(link.text, shortLinkLabel(link.text))}<span class="visually-hidden"> (opens in a new tab)</span><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M6 14L14 6M7.5 6H14v6.5"/></svg></a>`;
}

function slideHtml(work: Work): string {
  return `
    <article class="slide" data-day="${work.day}" aria-labelledby="slide-${work.day}-title">
      <div class="slide__info">
        <p class="slide__meta"><span class="slide__day">${work.day}</span> ${escapeHtml(work.role)}, ${escapeHtml(work.date)}</p>
        <h2 class="slide__title" id="slide-${work.day}-title" tabindex="-1">${escapeHtml(work.title)}</h2>
        <p class="slide__text" id="slide-${work.day}-text">${escapeHtml(work.description)}</p>
        <button type="button" class="slide__more" aria-expanded="false" aria-controls="slide-${work.day}-text slide-${work.day}-tags">Read more</button>
        <ul class="slide__tags" id="slide-${work.day}-tags" aria-label="Tags">${work.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>
        <div class="slide__actions"></div>
      </div>
      <!-- After the words in the DOM so Tab reaches the title and actions first; the grid still draws the picture underneath. -->
      <div class="slide__hero">${reelHtml(work)}</div>
    </article>`;
}

customElements.define('work-showcase', WorkShowcase);
