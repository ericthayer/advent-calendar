import { config } from '../config.js';
import { colonnade } from './colonnade.js';
import { giantDipper, type Dipper } from './dipper.js';
import { emit, h } from './dom.js';
import { listenForCodes, type EggDetail, type EggId } from './eggs.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { skyGlider } from './scenery.js';
import { CLIENT } from './sprites-santa-cruz.js';
import { bigWave } from './wave.js';

const SHOUT_MS = 1800;
/** The coaster runs a quiet lap on its own this often. */
const LAP_MS = 22_000;

/**
 * Hometown set pieces placed in the world: the Giant Dipper style coaster,
 * the caveman on the Sky Glider, the big wave, and the client waiting at the
 * end of the boardwalk. Owns the easter egg effects and emits `bw:egg`.
 */
export class SantaCruz {
  readonly dipper: Dipper;
  readonly client: HTMLElement;
  /** Casino-style colonnade behind the client at the end of the boardwalk. */
  readonly colonnade: HTMLElement = colonnade();
  readonly surf: HTMLElement = bigWave();
  #host: HTMLElement;
  #glider: HTMLElement | null = null;
  #stop: () => void = () => undefined;
  #surfing: Animation | null = null;
  #laps = 0;

  constructor(host: HTMLElement) {
    this.#host = host;
    this.dipper = giantDipper(4, () => this.play('dipper'));
    this.dipper.el.style.setProperty('--d0', String(config.santaCruz.dipperAt));
    this.client = h(
      'span',
      { class: 'bw-client', 'aria-hidden': 'true' },
      h('span', { class: 'bw-client__bubble' }, config.santaCruz.clientLine),
      pixelSvg(CLIENT, { scale: 4 }),
      h('span', { class: 'bw-client__tag' }, 'CLIENT'),
    );
    this.client.style.setProperty('--o', String(config.days - 1 + config.santaCruz.clientOffset));
    this.colonnade.style.setProperty('--o', String(config.days - 1));
  }

  glider(towers: readonly number[]): HTMLElement | null {
    this.#glider = skyGlider(towers, () => this.play('caveman'));
    return this.#glider;
  }

  listen(): void {
    this.#stop();
    this.#stop = listenForCodes((id) => this.play(id));
    clearInterval(this.#laps);
    this.#laps = window.setInterval(() => {
      if (!document.hidden) void this.dipper.ride(false);
    }, LAP_MS);
  }

  stop(): void {
    this.#stop();
    clearInterval(this.#laps);
  }

  /** The skater reached the last booth: the client waves them over. */
  atEnd(flag: boolean): void {
    this.client.toggleAttribute('greeting', flag);
  }

  play(id: EggId): void {
    if (id === 'caveman') this.#shout();
    else if (id === 'dipper') void this.dipper.ride();
    else this.#ride();
    emit<EggDetail>(this.#host, 'bw:egg', { id });
  }

  #shout(): void {
    const chair = this.#glider?.querySelector<HTMLElement>('.bw-glider__chair--caveman');
    if (!chair) return;
    chair.toggleAttribute('shout', true);
    window.setTimeout(() => chair.toggleAttribute('shout', false), SHOUT_MS);
  }

  #ride(): void {
    const el = this.surf;
    if (this.#surfing) return;
    el.toggleAttribute('riding', true);
    const done = (): void => {
      el.toggleAttribute('riding', false);
      this.#surfing = null;
    };
    if (reducedMotion() || typeof el.animate !== 'function') {
      window.setTimeout(done, 3000);
      return;
    }
    this.#surfing = el.animate(
      [{ translate: `${-el.offsetWidth}px 0` }, { translate: `${this.#host.clientWidth + 40}px 0` }],
      { duration: 3600, easing: 'cubic-bezier(.35,.1,.6,.9)' },
    );
    this.#surfing.finished.catch(() => undefined).then(done);
  }
}

declare global {
  interface HTMLElementEventMap {
    'bw:egg': CustomEvent<EggDetail>;
  }
}
