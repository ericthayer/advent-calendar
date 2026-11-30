import { gsap } from 'gsap';
import { config } from '../config.js';
import { h } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { pixelSvg } from '../lib/pixel.js';
import { BOARD, PLAYER_CRUISE, PLAYER_PUSH, PLAYER_RIDER } from '../lib/sprites.js';

const STRIDE_MS = 150;
/** Max gap between taps that still counts toward the same trick. */
const TAP_WINDOW_MS = 280;

/** Tap tricks, plus the handplant saved for reaching the client. */
export type Trick = 'ollie' | 'shove-it' | 'kickflip' | 'handplant';

const TRICKS: readonly Trick[] = ['ollie', 'shove-it', 'kickflip'];
const TRICK_NAMES: Readonly<Record<Trick, string>> = { ollie: 'Ollie!', 'shove-it': 'Shove-it!', kickflip: 'Kickflip!', handplant: 'Handplant!' };

/**
 * The skater. Push/cruise frames while skating; a split rider + board rig
 * for tricks. Tap once for an ollie, twice for a shove-it, three times for a kickflip.
 */
export class BwPlayer extends HTMLElement {
  #body!: HTMLElement;
  #frames: SVGSVGElement[] = [];
  #rig!: HTMLElement;
  #rider!: HTMLElement;
  #deck!: HTMLElement;
  #callout!: HTMLElement;
  #live!: HTMLElement;
  #frame = 0;
  #lastStride = 0;
  #dir = 1;
  #moving = false;
  #taps = 0;
  #tapTimer = 0;
  #busy: Promise<void> | null = null;

  connectedCallback(): void {
    if (this.#body) return;
    const palette = config.player.palette;
    this.#frames = [PLAYER_CRUISE, PLAYER_PUSH].map((grid, i) =>
      pixelSvg(grid, { scale: 4, palette, className: `bw-player__frame${i === 0 ? '' : ' is-off'}` }),
    );
    this.#rider = h('span', { class: 'bw-player__rider' }, pixelSvg(PLAYER_RIDER, { scale: 4, palette }));
    this.#deck = h('span', { class: 'bw-player__deck' }, pixelSvg(BOARD, { scale: 4, palette }));
    this.#rig = h('span', { class: 'bw-player__rig' }, this.#rider, this.#deck);
    this.#body = h('span', { class: 'bw-player__body', 'aria-hidden': 'true' }, ...this.#frames, this.#rig);
    this.#callout = h('span', { class: 'bw-player__callout', 'aria-hidden': 'true' });
    this.#live = h('span', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite' });

    const button = h('button', {
      type: 'button',
      class: 'bw-player__hit',
      'aria-label': 'Skater tricks: press once for an ollie, twice for a shove-it, three times for a kickflip',
    });
    button.addEventListener('click', () => this.tap());

    this.append(
      h('span', { class: 'bw-player__tag', 'aria-hidden': 'true' }, config.player.tag),
      this.#callout,
      this.#body,
      h('span', { class: 'bw-player__shadow', 'aria-hidden': 'true' }),
      button,
      this.#live,
    );
  }

  /** Called each frame the world scrolls; alternates push/cruise frames. */
  move(dx: number, time: number): void {
    const dir = dx > 0 ? 1 : -1;
    if (dir !== this.#dir) {
      this.#dir = dir;
      this.style.setProperty('--dir', String(dir));
    }
    this.#moving = true;
    this.toggleAttribute('moving', true);
    if (time - this.#lastStride > STRIDE_MS) {
      this.#lastStride = time;
      this.#show(this.#frame === 0 ? 1 : 0);
    }
  }

  idle(): void {
    if (!this.#moving) return;
    this.#moving = false;
    this.toggleAttribute('moving', false);
    this.#show(0);
  }

  /** True while a trick or bonk animation is playing. */
  get airborne(): boolean {
    return this.#busy !== null;
  }

  /** Callout above the skater (also announced politely). */
  shout(text: string): void {
    this.#say(text);
  }

  /** Clipped an obstacle: wobble, recover. Harmless, never blocks navigation. */
  bonk(): Promise<void> {
    if (this.#busy) return this.#busy;
    this.#say('Bonk!');
    if (reducedMotion()) return Promise.resolve();
    const body = this.#body;
    this.#busy = new Promise((resolve) => {
      gsap
        .timeline({
          onComplete: () => {
            gsap.set(body, { clearProps: 'transform' });
            this.#busy = null;
            resolve();
          },
        })
        .to(body, { rotation: -16, x: -6, duration: 0.08, ease: 'power1.out' })
        .to(body, { rotation: 12, x: 4, duration: 0.1 })
        .to(body, { rotation: -6, x: -2, duration: 0.1 })
        .to(body, { rotation: 0, x: 0, duration: 0.16, ease: 'power2.out' });
    });
    return this.#busy;
  }

  /** Arrival hop used when entering a booth (no callout). */
  ollie(): Promise<void> {
    return this.trick('ollie', false);
  }

  /** Plays a trick; resolves on landing. Ignored while another trick is airborne. */
  trick(name: Trick, announce = true): Promise<void> {
    if (this.#busy) return this.#busy;
    if (announce) this.#say(TRICK_NAMES[name]);
    if (reducedMotion()) return Promise.resolve();

    this.toggleAttribute('tricking', true);
    const tl = this.#timeline(name);
    this.#busy = new Promise((resolve) => {
      tl.eventCallback('onComplete', () => {
        gsap.set([this.#rig, this.#rider, this.#deck], { clearProps: 'transform' });
        this.toggleAttribute('tricking', false);
        this.#busy = null;
        resolve();
      });
    });
    return this.#busy;
  }

  /** One tap toward a trick, from a click on the skater or the up arrow. */
  tap(): void {
    if (this.#busy) return;
    this.#taps = Math.min(TRICKS.length, this.#taps + 1);
    clearTimeout(this.#tapTimer);
    // Third tap is the max: fire immediately instead of waiting out the window.
    if (this.#taps === TRICKS.length) this.#fire();
    else this.#tapTimer = window.setTimeout(() => this.#fire(), TAP_WINDOW_MS);
  }

  #fire(): void {
    const trick = TRICKS[this.#taps - 1] ?? 'ollie';
    this.#taps = 0;
    void this.trick(trick);
  }

  /** Board rotation is mirrored by the body's facing, so no direction math here. */
  #timeline(name: Trick): gsap.core.Timeline {
    const rig = this.#rig;
    const deck = this.#deck;
    const rider = this.#rider;
    const tl = gsap.timeline();
    switch (name) {
      case 'ollie':
        return tl
          .to(rig, { y: -34, duration: 0.2, ease: 'power2.out' })
          .to(deck, { rotation: -16, duration: 0.1, ease: 'power1.out' }, 0)
          .to(deck, { rotation: 0, duration: 0.12 }, 0.1)
          .to(rig, { y: 0, duration: 0.28, ease: 'bounce.out' });
      case 'shove-it':
        return tl
          .to(rig, { y: -46, duration: 0.22, ease: 'power2.out' })
          .to(deck, { y: 12, duration: 0.1 }, 0.05)
          .to(deck, { rotationY: 180, transformPerspective: 400, duration: 0.32, ease: 'none' }, 0.08)
          .to(deck, { y: 0, duration: 0.1 }, 0.4)
          .to(rig, { y: 0, duration: 0.3, ease: 'bounce.out' }, 0.42)
          .set(deck, { rotationY: 0 });
      case 'kickflip':
        return tl
          .to(rig, { y: -54, duration: 0.24, ease: 'power2.out' })
          .to(rider, { scaleY: 0.9, transformOrigin: '50% 100%', duration: 0.12 }, 0.05)
          .to(deck, { y: 16, rotation: -10, duration: 0.12 }, 0.05)
          .to(deck, { rotationX: 360, transformPerspective: 300, duration: 0.38, ease: 'power1.inOut' }, 0.1)
          .to(deck, { y: 0, rotation: 0, duration: 0.12 }, 0.44)
          .to(rider, { scaleY: 1, duration: 0.12 }, 0.44)
          .to(rig, { y: 0, duration: 0.32, ease: 'bounce.out' }, 0.46)
          .set(deck, { rotationX: 0 });
      case 'handplant': {
        /* Pop up, flip over a planted hand so the board is overhead, hold, roll back down */
        const lift = -rig.offsetHeight;
        return tl
          .to(rig, { y: -24, duration: 0.18, ease: 'power2.out' })
          .to(rig, { y: lift, rotation: 180, transformOrigin: '50% 100%', duration: 0.32, ease: 'power2.inOut' })
          .to(rider, { rotation: -8, transformOrigin: '50% 100%', duration: 0.2, yoyo: true, repeat: 1 }, '+=0.05')
          .to(rig, { y: -24, rotation: 360, duration: 0.32, ease: 'power2.inOut' }, '+=0.25')
          .to(rig, { y: 0, duration: 0.26, ease: 'bounce.out' })
          .set(rig, { rotation: 0 });
      }
    }
  }

  #say(text: string): void {
    this.#callout.textContent = text;
    this.#live.textContent = text;
    gsap.killTweensOf(this.#callout);
    if (reducedMotion()) {
      gsap.fromTo(this.#callout, { opacity: 1 }, { opacity: 0, delay: 0.9, duration: 0.2 });
      return;
    }
    gsap
      .timeline()
      .fromTo(this.#callout, { y: 0, scale: 0.6, opacity: 0 }, { y: -18, scale: 1, opacity: 1, duration: 0.22, ease: 'back.out(3)' })
      .to(this.#callout, { y: -30, opacity: 0, duration: 0.25, ease: 'power1.in' }, '+=0.6');
  }

  #show(i: number): void {
    this.#frame = i;
    this.#frames.forEach((f, n) => f.classList.toggle('is-off', n !== i));
  }
}

customElements.define('bw-player', BwPlayer);

declare global {
  interface HTMLElementTagNameMap {
    'bw-player': BwPlayer;
  }
}
