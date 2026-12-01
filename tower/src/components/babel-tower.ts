import { announce, escapeHtml, quizPref, store, unlockDateLabel } from '../app';
import { config } from '../data/config';
import { workFor } from '../data/works';
import { isUnlocked, nextUnlock, now } from '../lib/clock';
import { floorSvg } from '../lib/floor';
import { animateSky, openDoor } from '../lib/motion';
import { animatePassersby, passersbyHtml } from '../lib/passersby';
import { peopleFor, peopleSprite, personHtml } from '../lib/people';
import { placeholderArt } from '../lib/placeholder';
import { sunSvg } from '../lib/sun';
import { stairway, storeyArt, storeyDefs } from '../lib/storey';
import { playSunrise, setSunlit, type Sunrise } from '../lib/sunrise';
import type { Status } from '../lib/store';

export type StoreySelect = { day: number; status: Status; door: HTMLButtonElement };

const MAX_TIMEOUT = 2 ** 31 - 1;

/**
 * The tower: twenty-four storeys, first at the bottom. Keeps every door in
 * step with the clock and the visitor's progress.
 */
export class BabelTower extends HTMLElement {
  #statuses = new Map<number, Status>();
  #timer = 0;
  #opening = new Map<number, Promise<void>>();
  #reached = false;
  #sunrise: Sunrise | null = null;

  connectedCallback(): void {
    this.innerHTML = this.#template();
    this.#refresh(false);
    animateSky(this);
    animatePassersby(this);
    // The storeys are drawn at their real size, so they are redrawn when it changes.
    new ResizeObserver(() => this.#draw()).observe(this.querySelector('.tower')!);
    this.#draw();

    this.addEventListener('click', (event) => {
      if ((event.target as Element).closest('.sunrise-replay')) return void this.sunrise();
      if ((event.target as Element).closest('.sunrise-reset')) return void this.dispatchEvent(new CustomEvent('sun-reset', { bubbles: true }));
      const door = (event.target as Element).closest<HTMLButtonElement>('.door');
      if (!door) return;
      const day = Number(door.dataset.day);
      const detail: StoreySelect = { day, status: this.#statuses.get(day) ?? 'sealed', door };
      this.dispatchEvent(new CustomEvent('storey-select', { detail, bubbles: true }));
    });

    store.subscribe(() => this.#refresh(true));
    // Sealed doors describe themselves differently with the quiz off: relabel every storey.
    quizPref.subscribe(() => {
      this.#statuses.clear();
      this.#refresh(false);
    });
    // Timers stall in background tabs and across sleep, so look again on return.
    document.addEventListener('visibilitychange', () => !document.hidden && this.#refresh(true));
    window.addEventListener('focus', () => this.#refresh(true));
    this.#schedule();
  }

  #drawn = '';

  #draw(): void {
    const storeys = [...this.querySelectorAll<HTMLElement>('.storey')];
    const sizes = storeys.map((storey) => [storey.offsetWidth, storey.offsetHeight] as const);
    const key = sizes.join('|');
    if (key === this.#drawn || !sizes[0]?.[0]) return;
    this.#drawn = key;
    // Measure everything first, then write, so the browser lays out once.
    const door = storeys[0]!.querySelector<HTMLElement>('.door')!;
    const doorWidth = door.offsetWidth + 2 * (parseFloat(getComputedStyle(door).getPropertyValue('--frame')) || 8) + 6;
    storeys.forEach((storey, index) => {
      const [width, height] = sizes[index]!;
      const art = storey.querySelector<SVGElement>('.storey__art')!;
      art.setAttribute('viewBox', `0 0 ${width} ${height}`);
      const left = index % 2 === 1;
      art.innerHTML = storeyArt(width, height, doorWidth, left);
      // Climbers stand on the steps drawn in the stair doorway.
      const stairs = stairway(width, height, left);
      const flight = storey.querySelector<HTMLElement>('.storey__flight')!.style;
      flight.setProperty('--flight-left', `${(stairs.centre - stairs.half).toFixed(1)}px`);
      flight.setProperty('--flight-width', `${(2 * stairs.half).toFixed(1)}px`);
      flight.setProperty('--flight-bottom', `${stairs.base.toFixed(1)}px`);
      flight.setProperty('--flight-height', `${(6 * stairs.rise).toFixed(1)}px`);
      // The whole doorway, foot to crown, is the button that changes the colors.
      const doorway = storey.querySelector<HTMLElement>('.storey__stairs')!.style;
      doorway.setProperty('--stairs-left', `${(stairs.centre - stairs.half).toFixed(1)}px`);
      doorway.setProperty('--stairs-width', `${(2 * stairs.half).toFixed(1)}px`);
      doorway.setProperty('--stairs-bottom', `${stairs.base.toFixed(1)}px`);
      doorway.setProperty('--stairs-height', `${(stairs.spring + stairs.half).toFixed(1)}px`);
    });
  }

  doorFor(day: number): HTMLButtonElement | null {
    return this.querySelector<HTMLButtonElement>(`.door[data-day="${day}"]`);
  }

  /** Resolves once storey `day`'s door has finished swinging open. */
  opened(day: number): Promise<void> {
    return this.#opening.get(day) ?? Promise.resolve();
  }

  /** Puts the highest open storey in view, or the foot of the tower if none is. */
  scrollToClimb(): void {
    const open = [...this.#statuses].filter(([, status]) => status !== 'sealed').map(([day]) => day);
    const target = open.length ? this.doorFor(Math.max(...open)) : null;
    if (target) target.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, document.documentElement.scrollHeight);
  }

  #schedule(): void {
    clearTimeout(this.#timer);
    const next = nextUnlock(now());
    if (!next) return;
    this.#timer = window.setTimeout(() => this.#refresh(true), Math.min(next.at - now() + 50, MAX_TIMEOUT));
  }

  #refresh(animate: boolean): void {
    const t = now();
    for (let day = 1; day <= config.days; day++) {
      const work = workFor(day);
      const status = store.status(day, work.questionId, t);
      const before = this.#statuses.get(day);
      if (status === before) continue;
      this.#statuses.set(day, status);

      const door = this.doorFor(day)!;
      door.closest<HTMLElement>('.storey')!.dataset.status = status;
      door.setAttribute('aria-label', label(day, status, work.title));

      if (animate && before === 'sealed') {
        this.#opening.set(day, openDoor(door).finally(() => this.#opening.delete(day)));
        if (isUnlocked(day, t)) announce(`Day ${day} has opened.`);
      }
    }

    const reached = this.sunReached();
    if (reached !== this.#reached) {
      this.#reached = reached;
      // Reaching day 24 just now is the parent's to celebrate; a reset puts the sun down.
      if (!reached) this.setSunlit(false);
      else if (animate) this.dispatchEvent(new CustomEvent('sun-reached', { bubbles: true }));
    }
    this.#syncSunActions();

    this.#schedule();
  }

  /** True once storey 24 is open, by the clock or by answering its question. */
  sunReached(): boolean {
    return this.#statuses.get(config.days) !== 'sealed';
  }

  setSunlit(lit: boolean): void {
    this.#sunrise?.skip();
    setSunlit(this, lit);
    this.#syncSunActions();
  }

  /** Replay whenever the sun is up; reset only while it is up early, since after day 24 there is nothing to undo. */
  #syncSunActions(): void {
    const lit = this.hasAttribute('data-sunlit');
    this.querySelector<HTMLElement>('.sunrise-replay')!.hidden = !lit;
    this.querySelector<HTMLElement>('.sunrise-reset')!.hidden = !(lit && !isUnlocked(config.days, now()));
  }

  /** The day 24 reward: sun up, colour, and back down past everyone. Resolves when it is over or skipped. */
  sunrise(): Promise<void> {
    if (this.#sunrise) return this.#sunrise.done;
    const sunrise = playSunrise(this);
    this.#sunrise = sunrise;
    this.#syncSunActions();
    return sunrise.done.finally(() => {
      this.#sunrise = null;
      this.#syncSunActions();
    });
  }

  #template(): string {
    const storeys = Array.from({ length: config.days }, (_, index) => {
      const day = index + 1;
      const work = workFor(day);
      const people = peopleFor(day, config.days);
      const art = work.media?.poster ?? (work.media?.type === 'image' ? work.media.src : placeholderArt(day));
      return `
        <li class="storey" data-status="sealed" style="--i:${(index / (config.days - 1)).toFixed(4)}">
          <svg class="storey__art" aria-hidden="true" focusable="false"></svg>
          <span class="storey__flight" aria-hidden="true">${people.filter((p) => p.step !== undefined).map(personHtml).join('')}</span>
          <button class="storey__stairs" type="button" data-day="${day}" aria-pressed="false"></button>
          ${passersbyHtml(day)}
          <span class="storey__people" aria-hidden="true">${people.filter((p) => p.step === undefined).map(personHtml).join('')}</span>
          <button class="door" type="button" data-day="${day}">
            <span class="door__inside"><img class="door__art" src="${escapeHtml(art)}" alt="" decoding="async" /></span>
            <span class="door__leaf door__leaf--left"></span>
            <span class="door__leaf door__leaf--right"></span>
            <span class="door__plaque">${day}</span>
            <svg class="door__mark" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>
          </button>
        </li>`;
    }).join('');

    const cloud = (style: string, extra = '') => `<span class="cloud ${extra}" style="${style}"></span>`;
    const sky = [
      cloud('top:8%;left:-4%;--s:1.5'),
      cloud('top:19%;right:-6%;--s:1.1', 'cloud--behind cloud--flip'),
      cloud('top:33%;left:4%;--s:.8', 'cloud--behind'),
      cloud('top:47%;right:2%;--s:1.3', 'cloud--flip'),
      cloud('top:61%;left:-8%;--s:1.2', 'cloud--behind cloud--flip'),
      cloud('top:76%;right:-3%;--s:.9'),
    ].join('');

    const cover = [
      cloud('bottom:-3%;left:50%;--s:2.4;--dx:-50%'),
      cloud('bottom:6%;left:50%;--s:2.6;--dx:-66%', 'cloud--flip'),
      cloud('bottom:22%;left:50%;--s:2.2;--dx:-30%'),
      cloud('bottom:38%;left:50%;--s:2;--dx:-70%', 'cloud--flip'),
      cloud('bottom:12%;left:50%;--s:1.9;--dx:-10%', 'cloud--flip'),
      cloud('bottom:52%;left:50%;--s:1.6;--dx:-44%'),
    ].join('');

    return `
      <div class="ground" aria-hidden="true">${floorSvg()}</div>
      <ol class="tower" aria-label="The tower, day 1 at the bottom">${storeys}</ol>
      <div class="summit">
        <div class="summit__plinth" aria-hidden="true"></div>
        <div class="summit__sun" aria-hidden="true">${sunSvg()}</div>
        ${cover}
        <div class="sunrise-actions">
          <button class="button sunrise-replay" type="button" hidden>Watch the sun shine again</button>
          <button class="button sunrise-reset" type="button" hidden>
            <svg class="sunrise-reset__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg>
            <span class="sunrise-reset__label">Reset the sun</span>
          </button>
        </div>
      </div>
      <div class="tower-rays" aria-hidden="true"></div>
      ${peopleSprite()}${storeyDefs()}
      <div class="sky" aria-hidden="true">${sky}</div>`;
  }
}

function label(day: number, status: Status, title: string): string {
  if (status === 'sealed')
    return `Day ${day}. Sealed until ${unlockDateLabel(day)}. ${quizPref.on ? 'Answer a question to open it early.' : 'Open it early.'}`;
  const question = status === 'answered' ? 'Question answered.' : 'Question not answered yet.';
  return `Day ${day}, open. ${title}. ${question}`;
}

customElements.define('babel-tower', BabelTower);
