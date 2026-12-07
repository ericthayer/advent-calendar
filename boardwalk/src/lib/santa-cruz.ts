import { config } from '../config.js';
import { colonnade } from './colonnade.js';
import { giantDipper, type Dipper } from './dipper.js';
import { logRide, type LogRide } from './log-ride.js';
import { pirateShip } from './pirate-ship.js';
import { waveJammer } from './wave-jammer.js';
import { emit, h } from './dom.js';
import { listenForCodes, type EggDetail, type EggId } from './eggs.js';
import { reducedMotion } from './motion.js';
import { PARK_PALETTE } from './park-palette.js';
import { pixelSvg } from './pixel.js';
import { skyGlider } from './scenery.js';
import { skyBadge, type SkyBadge } from './sky-badge.js';
import { CLIENT, SURFER_STAND } from './sprites-santa-cruz.js';
import { SurfGame } from './surf-game.js';
import { bigWave } from './wave.js';
import { sfx } from './sound/sfx.js';

const SHOUT_MS = 1800;
/** The coaster runs a quiet lap on its own this often. */
const LAP_MS = 22_000;

/**
 * Hometown set pieces placed in the world: the log flume, the Giant Dipper
 * style coaster, the Wave Jammer, the pirate ship, the cavemen on the Sky
 * Glider, the big wave, the sun / moon badge, and the client waiting at the
 * end of the boardwalk. Owns the easter egg effects and emits `bw:egg`.
 */
export class SantaCruz {
  readonly dipper: Dipper;
  readonly logRide: LogRide = logRide();
  readonly waveJammer: HTMLElement = waveJammer();
  readonly pirateShip: HTMLElement = pirateShip();
  readonly client: HTMLElement;
  /** Casino-style colonnade behind the client at the end of the boardwalk. */
  readonly colonnade: HTMLElement = colonnade();
  readonly surf: HTMLElement = bigWave();
  /** Surfer on the boardwalk who hints at the SURF egg when the skater rolls by. */
  readonly surfer: HTMLElement;
  /** Sun / moon tap target and the badge it pops. */
  readonly sky: SkyBadge = skyBadge(() => this.play('sky'));
  #host: HTMLElement;
  #glider: HTMLElement | null = null;
  #stop: () => void = () => undefined;
  #surfing: Animation | null = null;
  #surfGame: SurfGame | null = null;
  #laps = 0;

  constructor(host: HTMLElement) {
    this.#host = host;
    this.dipper = giantDipper(5, () => this.play('dipper'));
    this.dipper.el.style.setProperty('--d0', String(config.santaCruz.dipperAt));
    this.logRide.el.style.setProperty('--d0', String(config.santaCruz.logRideAt));
    this.waveJammer.style.setProperty('--d0', String(config.santaCruz.waveJammerAt));
    this.pirateShip.style.setProperty('--d0', String(config.santaCruz.pirateAt));
    this.client = h(
      'span',
      { class: 'bw-client', 'aria-hidden': 'true' },
      h('span', { class: 'bw-client__bubble' }, config.santaCruz.clientLine),
      pixelSvg(CLIENT, { scale: 2, palette: PARK_PALETTE }),
      h('span', { class: 'bw-client__tag' }, 'CLIENT'),
    );
    this.client.style.setProperty('--o', String(config.days - 1 + config.santaCruz.clientOffset));
    this.surfer = h(
      'div',
      { class: 'bw-surfer' },
      h(
        'div',
        { class: 'bw-surfer__bubble', role: 'group', 'aria-label': 'Surfer says' },
        h('p', { class: 'bw-surfer__line' }, 'Dude, the point is firing!'),
        h('p', { class: 'bw-surfer__how' }, 'Type ', h('kbd', {}, 'S U R F'), ' any time, or hit the button.'),
        h('button', { type: 'button', class: 'nes-btn bw-surfer__go', tabindex: -1, onclick: () => this.play('surf') }, 'SURF!'),
      ),
      h('span', { class: 'bw-surfer__sprite', 'aria-hidden': 'true' }, pixelSvg(SURFER_STAND, { scale: 2, palette: PARK_PALETTE })),
    );
    this.surfer.style.setProperty('--o', String(config.santaCruz.surferAt));
  }

  glider(): HTMLElement | null {
    this.#glider = skyGlider(config.santaCruz.gliderTowers, () => this.play('caveman'));
    return this.#glider;
  }

  listen(): void {
    this.#stop();
    this.#stop = listenForCodes((id) => this.play(id));
    clearInterval(this.#laps);
    this.#laps = window.setInterval(() => {
      if (document.hidden) return;
      void this.dipper.ride(false);
      window.setTimeout(() => void this.logRide.ride(), LAP_MS / 2);
    }, LAP_MS);
  }

  stop(): void {
    this.#stop();
    clearInterval(this.#laps);
  }

  /** Opens the surfer's hint while the skater is within reach of him. */
  surferNear(near: boolean): void {
    if (near === this.surfer.hasAttribute('talking')) return;
    this.surfer.toggleAttribute('talking', near);
    this.surfer.querySelector<HTMLButtonElement>('.bw-surfer__go')?.setAttribute('tabindex', near ? '0' : '-1');
  }

  /** The skater reached the last booth: the client waves them over. */
  atEnd(flag: boolean): void {
    this.client.toggleAttribute('greeting', flag);
  }

  play(id: EggId): void {
    const cue = ({ caveman: 'ooga', dipper: 'coaster', sky: 'chime', surf: null } as const)[id];
    if (cue) sfx(cue);
    if (id === 'caveman') this.#shout();
    else if (id === 'dipper') void this.dipper.ride();
    else if (id === 'sky') this.sky.toggle();
    else this.#ride();
    emit<EggDetail>(this.#host, 'bw:egg', { id });
  }

  #shout(): void {
    const chairs = this.#glider?.querySelectorAll<HTMLElement>('.bw-glider__chair--caveman') ?? [];
    chairs.forEach((chair) => {
      chair.toggleAttribute('shout', true);
      window.setTimeout(() => chair.toggleAttribute('shout', false), SHOUT_MS);
    });
  }

  /** SURF: a quick surfing round; reduced motion keeps the gentler passing wave. */
  #ride(): void {
    if (!reducedMotion()) {
      this.#surfGame ??= new SurfGame();
      if (!this.#surfGame.open) this.#surfGame.play();
      return;
    }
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
