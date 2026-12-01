import dogUrl from '../art/dog.svg';
import giftsUrl from '../art/gifts.svg';
import { santaArm } from '../art/santa';
import treeUrl from '../art/tree.svg';
import { draw, markEntered, readChoice, saveChoice } from '../choice';
import { type Experience, type ExperienceId, experienceFor, experiences, isExperienceId } from '../experiences';
import { type SlotReel } from './slot-reel';
import './slot-reel';

type State = 'idle' | 'spinning' | 'won';

const BULBS = 13;
/** Each reel turns a little longer than the one before it, so they stop left to right. */
const REEL_TIMING = [
  { duration: 1500, tiles: 8 },
  { duration: 2100, tiles: 12 },
  { duration: 2800, tiles: 16 },
] as const;

const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Where each coin of the payout comes to rest: x and y in cqi from the tray, then its spin. */
const PAYOUT = [
  [-33, 6.5, -40], [-22, 8.5, 25], [-12, 6, -15], [-3, 9, 50], [7, 6.5, -30], [17, 8.5, 20], [28, 6, -55], [37, 8, 35], [-27, 3.5, 10], [22, 3.5, -20],
] as const;

const payout = (): string =>
  PAYOUT.map(
    ([x, y, turn], index) =>
      `<span class="coin${index % 4 === 3 ? ' coin--mint' : ''}" style="--x:${x}cqi;--y:${y}cqi;--turn:${turn}deg;--i:${index}"></span>`,
  ).join('');

const bulbs = (): string => Array.from({ length: BULBS }, (_, index) => `<span style="--i:${index}"></span>`).join('');

const prop = (name: string, url: string, width: number, height: number): string =>
  `<img class="prop prop--${name}" src="${url}" alt="" width="${width}" height="${height}" decoding="async" />`;

const template = document.createElement('template');
// Static, trusted markup. Names and links are filled in from experiences.ts with textContent.
template.innerHTML = `
  <section class="machine" data-state="idle" aria-labelledby="machine-sign">
    <div class="machine__body">
      <div class="machine__crown" aria-hidden="true"></div>
      <h2 class="machine__sign" id="machine-sign">Pick your advent</h2>
      <div class="machine__bay">
        <div class="machine__bulbs" aria-hidden="true">${bulbs()}</div>
        <div class="machine__reels" role="img">
          <slot-reel></slot-reel><slot-reel></slot-reel><slot-reel></slot-reel>
        </div>
        <div class="machine__bulbs machine__bulbs--low" aria-hidden="true">${bulbs()}</div>
      </div>
      <div class="machine__deck">
        <p class="machine__status" role="status" aria-live="polite" aria-atomic="true"></p>
        <div class="machine__actions">
          <button type="button" class="spin"><span class="spin__label">Spin</span></button>
        </div>
      </div>
    </div>
    <div class="machine__base" aria-hidden="true"></div>
    <div class="machine__payout" aria-hidden="true">${payout()}</div>
    ${prop('tree', treeUrl, 420, 640)}${prop('gifts', giftsUrl, 460, 320)}${prop('dog', dogUrl, 300, 360)}
    <div class="lever" aria-hidden="true">
      <span class="lever__mount"></span>
      <span class="lever__arm">
        <span class="lever__cane"></span>
        <span class="lever__knob"></span>
        <span class="lever__santa">${santaArm}</span>
      </span>
    </div>
  </section>`;

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The slot machine. Its three reels show the three calendars; Spin draws
 * one at random and stops every reel on it. The links it wraps (its light
 * DOM) stay the direct way in, and are all there is without JavaScript.
 */
export class JackpotMachine extends HTMLElement {
  #machine!: HTMLElement;
  #reels: SlotReel[] = [];
  #reelGroup!: HTMLElement;
  #status!: HTMLElement;
  #spin!: HTMLButtonElement;
  #spinLabel!: HTMLElement;
  /** The way in to the calendar that was drawn. Made on the first result: a link with nowhere to go is not a link. */
  #enter: HTMLAnchorElement | null = null;
  #drawn: ExperienceId | null = null;
  #built = false;

  connectedCallback(): void {
    if (this.#built) return;
    this.#built = true;
    this.prepend(template.content.cloneNode(true));

    this.#machine = this.querySelector<HTMLElement>('.machine')!;
    this.#reelGroup = this.querySelector<HTMLElement>('.machine__reels')!;
    this.#reels = [...this.querySelectorAll<SlotReel>('slot-reel')];
    this.#status = this.querySelector<HTMLElement>('.machine__status')!;
    this.#spin = this.querySelector<HTMLButtonElement>('.spin')!;
    this.#spinLabel = this.querySelector<HTMLElement>('.spin__label')!;

    this.#reels.forEach((reel, index) => {
      const experience = experiences[index % experiences.length];
      if (experience) reel.show(experience.id);
    });
    this.#describeReels();
    this.#status.textContent = 'Spin and let Santa choose.';

    this.#spin.addEventListener('click', () => void this.spin());
    // The lever is a pointer shortcut for the Spin button, which is the keyboard and screen-reader control.
    this.querySelector('.lever')!.addEventListener('click', () => void this.spin());
    this.addEventListener('click', (event) => this.#remember(event));
    this.#welcomeBack();
  }

  /** Draws a calendar and stops all three reels on it. */
  async spin(): Promise<void> {
    if (this.#machine.dataset.state === 'spinning') return;
    const winner = draw(experiences, this.#drawn ? experienceFor(this.#drawn) : null);
    this.#drawn = winner.id;
    this.#setState('spinning');
    // The last result's link keeps its place but cannot be used while the reels turn.
    if (this.#enter) this.#enter.inert = true;
    this.#spin.setAttribute('aria-disabled', 'true');
    this.#reelGroup.setAttribute('aria-label', 'The reels are spinning.');
    // Sighted visitors watch the reels; the live region stays quiet until there is a result.
    this.#status.textContent = '';

    if (reducedMotion()) {
      this.#reels.forEach((reel) => reel.show(winner.id));
    } else {
      await wait(260);
      await Promise.all(this.#reels.map((reel, index) => reel.spinTo(winner.id, REEL_TIMING[index] ?? REEL_TIMING[0])));
    }
    this.#land(winner);
  }

  #land(winner: Experience): void {
    this.#setState('won');
    this.#describeReels();
    this.#status.textContent = `Three of a kind. You drew ${winner.name}.`;
    const enter = this.#enter ?? document.createElement('a');
    enter.className = 'enter';
    enter.href = winner.href;
    enter.dataset.pick = winner.id;
    enter.textContent = `Open ${winner.name}`;
    enter.inert = false;
    // Above Spin again, and before it in the tab order.
    if (!this.#enter) this.#spin.before(enter);
    this.#enter = enter;
    this.#machine.dataset.drawn = winner.id;
    this.#spinLabel.textContent = 'Spin again';
    this.#spin.removeAttribute('aria-disabled');
    // Whoever pressed Spin lands on the way in; Spin again is the next stop.
    if (document.activeElement === this.#spin) enter.focus({ preventScroll: true });
  }

  #setState(state: State): void {
    this.#machine.dataset.state = state;
  }

  #describeReels(): void {
    const names = this.#reels.map((reel) => (reel.showing ? experienceFor(reel.showing).name : ''));
    this.#reelGroup.setAttribute('aria-label', `The reels show ${names.join(', ')}.`);
  }

  /** Any link with data-pick is a way in: note the choice before the browser follows it. */
  #remember(event: MouseEvent): void {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-pick]');
    const id = link?.dataset.pick;
    if (!link || !isExperienceId(id)) return;
    saveChoice(id);
    if (id === 'tower') markEntered();
  }

  /** On a return visit, mark the calendar the visitor opened last time. */
  #welcomeBack(): void {
    const last = readChoice();
    if (!last) return;
    const link = this.querySelector<HTMLAnchorElement>(`.picks a[data-pick="${last}"]`);
    if (!link) return;
    const note = document.createElement('span');
    note.className = 'tag__last';
    note.textContent = 'Your last pick';
    link.append(note);
    link.closest('li')?.classList.add('is-last');
  }
}

if (!customElements.get('jackpot-machine')) customElements.define('jackpot-machine', JackpotMachine);
