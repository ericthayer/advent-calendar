import { symbols } from '../art/symbols';
import { type ExperienceId, experienceFor, experiences } from '../experiences';

export type SpinOptions = {
  /** How long this reel turns, in milliseconds. */
  readonly duration: number;
  /** How many tiles pass before it stops. */
  readonly tiles: number;
};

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
  image.width = 560;
  image.height = 700;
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

  /** Puts a calendar in the window with no movement. */
  show(id: ExperienceId): void {
    this.#animation?.cancel();
    this.#animation = null;
    this.#showing = id;
    this.dataset.show = id;
    delete this.dataset.fast;
    if (!this.#strip) return;
    this.#strip.style.height = '100%';
    this.#strip.replaceChildren(calendarTile(id));
  }

  /** Spins down onto a calendar. Resolves when the reel has stopped. */
  async spinTo(id: ExperienceId, { duration, tiles }: SpinOptions): Promise<void> {
    const strip = this.#strip;
    const from = this.#showing;
    if (!strip || !from) return this.show(id);

    // Top to bottom: a spare tile for the overshoot, the stop, the passing tiles, what shows now.
    const passing: HTMLElement[] = [];
    const offset = experiences.findIndex((experience) => experience.id === from);
    for (let step = 0; step < tiles; step++) {
      const calendar = experiences[(offset + 1 + Math.floor(step / 2)) % experiences.length];
      passing.push(step % 2 === 0 || !calendar ? symbolTile(step + offset) : calendarTile(calendar.id));
    }
    const all = [symbolTile(offset + 3), calendarTile(id), ...passing.reverse(), calendarTile(from)];
    const count = all.length;
    strip.style.height = `${count * 100}%`;
    strip.replaceChildren(...all);

    this.dataset.fast = '';
    const blurOff = window.setTimeout(() => delete this.dataset.fast, duration * 0.62);
    this.#animation = strip.animate(
      [{ transform: `translateY(${(-(count - 1) / count) * 100}%)` }, { transform: `translateY(${(-1 / count) * 100}%)` }],
      { duration, easing: EASING, fill: 'forwards' },
    );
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
