import { symbols } from '../art/symbols';
import { type ExperienceId, experienceFor, experiences } from '../experiences';

export type SpinOptions = {
  /** How long this reel turns, in milliseconds. */
  readonly duration: number;
  /** How many tiles pass before it stops. */
  readonly tiles: number;
};

/** How much of the neighboring tile shows above and below the one on the payline, as a share of a tile. */
const PEEK = 0.26;

/** Where the strip sits so tile `index` of `count` is on the payline. */
const offset = (index: number, count: number): string => `translateY(${(-(index - PEEK) / count) * 100}%)`;

/** Strip height for `count` tiles, as a share of the window (one tile plus the two peeks). */
const stripHeight = (count: number): string => `${(count * 100) / (1 + PEEK * 2)}%`;

/** Ends a hair past the stop and settles back, like a reel catching on its pawl. */
const EASING = 'cubic-bezier(0.1, 0.6, 0.2, 1.04)';

function calendarTile(id: ExperienceId): HTMLElement {
  const experience = experienceFor(id);
  const tile = document.createElement('div');
  tile.className = 'reel__tile';
  const image = document.createElement('img');
  image.src = experience.thumb;
  // The reels are named as a group by the machine, so each picture is decorative.
  image.alt = '';
  image.width = 360;
  image.height = 450;
  image.decoding = 'async';
  tile.append(image);
  return tile;
}

function symbolTile(index: number): HTMLElement {
  const tile = document.createElement('div');
  tile.className = 'reel__tile reel__tile--symbol';
  // Static, trusted markup from art/symbols.ts.
  tile.innerHTML = symbols[index % symbols.length] ?? '';
  return tile;
}

/**
 * One reel of the slot machine. It shows a single calendar at rest, and
 * `spinTo` runs a strip of calendars and ornaments past the window before
 * stopping on the one asked for.
 */
export class SlotReel extends HTMLElement {
  #strip: HTMLElement | null = null;
  #showing: ExperienceId | null = null;
  #animation: Animation | null = null;

  connectedCallback(): void {
    if (this.#strip) return;
    this.classList.add('reel');
    this.#strip = document.createElement('div');
    this.#strip.className = 'reel__strip';
    const glass = document.createElement('span');
    glass.className = 'reel__glass';
    this.append(this.#strip, glass);
    const first = this.dataset.show;
    if (first) this.show(first as ExperienceId);
  }

  get showing(): ExperienceId | null {
    return this.#showing;
  }

  /** Puts a calendar on the payline with no movement, an ornament peeking in above and below. */
  show(id: ExperienceId): void {
    this.#animation?.cancel();
    this.#animation = null;
    this.#showing = id;
    this.dataset.show = id;
    delete this.dataset.fast;
    if (!this.#strip) return;
    const seat = experiences.findIndex((experience) => experience.id === id) + Number(this.dataset.reel ?? 0);
    this.#strip.style.height = stripHeight(3);
    this.#strip.style.transform = offset(1, 3);
    this.#strip.replaceChildren(symbolTile(seat), calendarTile(id), symbolTile(seat + 2));
  }

  /** Spins down onto a calendar. Resolves when the reel has stopped. */
  async spinTo(id: ExperienceId, { duration, tiles }: SpinOptions): Promise<void> {
    const strip = this.#strip;
    const from = this.#showing;
    if (!strip || !from) return this.show(id);

    // Top to bottom: the ornament above the stop, the stop, the passing tiles, what shows now, the ornament below it.
    const passing: HTMLElement[] = [];
    const seat = experiences.findIndex((experience) => experience.id === from);
    for (let step = 0; step < tiles; step++) {
      const calendar = experiences[(seat + 1 + Math.floor(step / 2)) % experiences.length];
      passing.push(step % 2 === 0 || !calendar ? symbolTile(step + seat) : calendarTile(calendar.id));
    }
    const all = [symbolTile(seat + 3), calendarTile(id), ...passing.reverse(), calendarTile(from), symbolTile(seat + 1)];
    const count = all.length;
    strip.style.height = stripHeight(count);
    strip.replaceChildren(...all);

    this.dataset.fast = '';
    const blurOff = window.setTimeout(() => delete this.dataset.fast, duration * 0.62);
    this.#animation = strip.animate([{ transform: offset(count - 2, count) }, { transform: offset(1, count) }], {
      duration,
      easing: EASING,
      fill: 'forwards',
    });
    try {
      await this.#animation.finished;
    } catch {
      // Cancelled by a newer show(): that call owns the window now.
      return;
    } finally {
      window.clearTimeout(blurOff);
    }
    this.show(id);
  }
}

if (!customElements.get('slot-reel')) customElements.define('slot-reel', SlotReel);

declare global {
  interface HTMLElementTagNameMap {
    'slot-reel': SlotReel;
  }
}
