import { escapeHtml } from '../app';
import { type Media, type Work } from '../data/works';
import { placeholderArt } from '../lib/placeholder';

/** Every storey's slideshow has this many pictures. */
export const REEL_LENGTH = 3;

type Frame = { media: Media | undefined; variant: number };

/** Real pictures first (gallery, then the hero for slide 1), generated art for the rest. */
export function framesFor(work: Work): Frame[] {
  return Array.from({ length: REEL_LENGTH }, (_, index) => ({
    media: work.gallery[index] ?? (index === 0 ? work.media : undefined),
    variant: index,
  }));
}

function frameMedia(work: Work, { media, variant }: Frame): string {
  if (media?.type === 'video') {
    return `<video src="${escapeHtml(media.src)}" ${media.poster ? `poster="${escapeHtml(media.poster)}"` : ''} muted loop playsinline controls preload="none" aria-label="${escapeHtml(media.alt)}"></video>`;
  }
  const src = media ? escapeHtml(media.src) : placeholderArt(work.day, variant);
  const alt = media ? escapeHtml(media.alt) : '';
  return `<img src="${src}" alt="${alt}" decoding="async" ${variant > 0 ? 'loading="lazy"' : ''} />`;
}

const chevron = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

/** Markup for one storey's slideshow. The element wires itself up when it connects. */
export function reelHtml(work: Work): string {
  const frames = framesFor(work);
  return `
    <work-reel class="reel" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(work.title)}, pictures">
      <div class="reel__frames">
        ${frames
          .map(
            (frame, index) => `
          <figure class="reel__frame" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${REEL_LENGTH}" ${index === 0 ? 'data-active' : 'aria-hidden="true" inert'}>
            ${frameMedia(work, frame)}
          </figure>`,
          )
          .join('')}
      </div>
      <div class="reel__controls">
        <button type="button" class="reel__nav" data-step="-1" aria-label="Previous picture">${chevron('M15 5l-7 7 7 7')}</button>
        <p class="reel__count" aria-live="polite" aria-atomic="true">1 of ${REEL_LENGTH}</p>
        <button type="button" class="reel__nav" data-step="1" aria-label="Next picture">${chevron('M9 5l7 7-7 7')}</button>
      </div>
    </work-reel>`;
}

/**
 * A storey's three pictures, one at a time. Buttons and arrow keys move
 * through them and wrap at the ends, so focus never lands on a disabled
 * button. No autoplay; the crossfade is dropped under reduced motion (CSS).
 */
export class WorkReel extends HTMLElement {
  #index = 0;
  #frames: HTMLElement[] = [];
  #count: HTMLElement | null = null;

  connectedCallback(): void {
    this.#frames = [...this.querySelectorAll<HTMLElement>('.reel__frame')];
    this.#count = this.querySelector('.reel__count');
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKeydown);
  }

  get index(): number {
    return this.#index;
  }

  /** Shows picture `index` (0-based); out-of-range values wrap. */
  goTo(index: number): void {
    const total = this.#frames.length;
    if (!total) return;
    this.#index = ((index % total) + total) % total;
    this.#frames.forEach((frame, i) => {
      const active = i === this.#index;
      frame.toggleAttribute('data-active', active);
      frame.inert = !active;
      if (active) frame.removeAttribute('aria-hidden');
      else {
        frame.setAttribute('aria-hidden', 'true');
        frame.querySelector('video')?.pause();
      }
    });
    if (this.#count) this.#count.textContent = `${this.#index + 1} of ${total}`;
  }

  #onClick = (event: Event): void => {
    const nav = (event.target as Element).closest<HTMLElement>('.reel__nav');
    if (!nav) return;
    // The showcase treats clicks on a neighbouring storey as "go there"; this one is ours.
    event.stopPropagation();
    this.goTo(this.#index + Number(nav.dataset.step));
  };

  #onKeydown = (event: KeyboardEvent): void => {
    const moves: Record<string, () => number> = {
      ArrowLeft: () => this.#index - 1,
      ArrowRight: () => this.#index + 1,
      Home: () => 0,
      End: () => this.#frames.length - 1,
    };
    const move = moves[event.key];
    if (!move) return;
    // Arrow keys elsewhere in the showcase change the day; inside the reel they change the picture.
    event.preventDefault();
    event.stopPropagation();
    this.goTo(move());
  };
}

if (!customElements.get('work-reel')) customElements.define('work-reel', WorkReel);
