import { gsap } from 'gsap';
import { config } from '../config.js';
import { DAYS } from '../data/days.js';
import { crowd } from '../lib/crowd.js';
import { h } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { Npcs } from '../lib/npcs.js';
import { SantaCruz } from '../lib/santa-cruz.js';
import { buildScenery, buildSky, type Layer } from '../lib/scenery.js';
import { store } from '../lib/store.js';
import { unlockedThrough } from '../lib/time.js';
import './bw-booth.js';
import './bw-player.js';
import type { BwBooth } from './bw-booth.js';
import type { BwPlayer } from './bw-player.js';
import { sfx } from '../lib/sound/sfx.js';

interface Metrics {
  deck: number;
  scale: number;
  spacing: number;
  boothW: number;
  playerX: number;
  start: number;
}

const IDLE_MS = 160;

/** The side-scrolling boardwalk: parallax scenery, booths, and the skater. */
export class BwWorld extends HTMLElement {
  readonly player = document.createElement('bw-player') as BwPlayer;
  /** Resolves after the first measured layout, before which targets are unknown. */
  readonly ready: Promise<void>;
  #markReady: () => void = () => undefined;
  #focus = 0;
  #scroller!: HTMLElement;
  #track!: HTMLOListElement;
  #scenery: HTMLElement = h('div', { class: 'bw-world__scenery' });
  #booths = new Map<number, BwBooth>();
  #m: Metrics = { deck: 112, scale: 1, spacing: config.boothSpacing, boothW: config.boothWidth, playerX: 0, start: 0 };
  #lastX = 0;
  #lastMove = 0;
  #raf = 0;
  #near = 0;
  #tween: gsap.core.Tween | null = null;
  #quietFocus = false;
  #ro = new ResizeObserver(() => this.#layout());
  #santaCruz = new SantaCruz(this);
  #npcs = new Npcs({
    hop: () => void this.player.trick('ollie', false),
    bonk: () => void this.player.bonk(),
    cleared: () => this.player.shout('Cleared!'),
  });

  constructor() {
    super();
    this.ready = new Promise((resolve) => {
      this.#markReady = resolve;
    });
  }

  connectedCallback(): void {
    if (this.#scroller) return;
    this.#track = h('ol', { class: 'bw-world__track', 'aria-label': 'Advent calendar booths, December 1 to 24' });
    for (const entry of DAYS) {
      const booth = document.createElement('bw-booth') as BwBooth;
      booth.entry = entry;
      booth.style.setProperty('--i', String(entry.day - 1));
      this.#booths.set(entry.day, booth);
      this.#track.append(h('li', { class: 'bw-world__slot' }, booth));
    }
    const sc = this.#santaCruz;
    const glider = sc.glider();
    this.#scroller = h('div', { class: 'bw-world__scroller' }, sc.logRide.el, sc.dipper.el, sc.waveJammer, sc.colonnade, sc.pirateShip, glider, crowd(), this.#track, sc.client, sc.surfer, this.#npcs.el);
    this.append(buildSky(), sc.sky.badge, h('div', { class: 'bw-world__sea', 'aria-hidden': 'true' }), this.#scenery, this.#scroller, sc.sky.hit, this.player, sc.surf);

    this.#scroller.addEventListener('scroll', () => this.#kick(), { passive: true });
    this.#scroller.addEventListener('wheel', (e) => this.#onWheel(e), { passive: false });
    for (const type of ['pointerdown', 'touchstart'] as const) {
      this.#scroller.addEventListener(type, () => this.#tween?.kill(), { passive: true });
    }
    this.#track.addEventListener('keydown', (e) => this.#onKey(e));
    document.addEventListener('keydown', this.#onJumpKey);
    this.#track.addEventListener('focusin', (e) => this.#onFocus(e));
    this.#ro.observe(this);
    sc.listen();
  }

  disconnectedCallback(): void {
    this.#ro.disconnect();
    this.#santaCruz.stop();
    document.removeEventListener('keydown', this.#onJumpKey);
  }

  booth(day: number): BwBooth {
    const booth = this.#booths.get(day);
    if (!booth) throw new Error(`No booth for day ${day}`);
    return booth;
  }

  /** Booth the skater is parked at, or the closest one. */
  get nearDay(): number {
    return this.#near || this.#closest(this.#scroller.scrollLeft).day;
  }

  refresh({ animate = false, hold = 0 }: { animate?: boolean; hold?: number } = {}): Promise<void> {
    const through = unlockedThrough();
    const jobs = [...this.#booths.values()].map((b) =>
      b.update(
        {
          open: store.isOpen(b.day) && b.day !== hold,
          answered: store.isAnswered(b.day),
          seen: store.isSeen(b.day),
          today: b.day === through,
        },
        animate,
      ),
    );
    return Promise.all(jobs).then(() => undefined);
  }

  /** Skates to a booth. Resolves on arrival (or immediately for reduced motion). */
  glideTo(day: number): Promise<void> {
    this.#focus = day;
    const target = this.#targetFor(day);
    const sc = this.#scroller;
    this.#tween?.kill();
    const dist = Math.abs(target - sc.scrollLeft);
    if (reducedMotion() || dist < 2) {
      sc.scrollLeft = target;
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.#tween = gsap.to(sc, {
        scrollLeft: target,
        duration: Math.min(1.8, Math.max(0.35, dist / 1300)),
        ease: 'power2.inOut',
        onComplete: resolve,
        onInterrupt: resolve,
      });
    });
  }

  jumpTo(day: number): void {
    this.#focus = day;
    this.#tween?.kill();
    this.#scroller.scrollLeft = this.#targetFor(day);
    this.#kick();
  }

  /** Moves focus and the skater one booth left or right. */
  step(delta: number): void {
    const day = Math.max(1, Math.min(config.days, this.nearDay + delta));
    this.#quietFocus = true;
    this.booth(day).button.focus({ preventScroll: true });
    this.#quietFocus = false;
    void this.glideTo(day);
  }

  #targetFor(day: number): number {
    const { start, spacing, boothW, playerX } = this.#m;
    const max = this.#scroller.scrollWidth - this.#scroller.clientWidth;
    return Math.max(0, Math.min(max, start + (day - 1) * spacing + boothW / 2 - playerX));
  }

  #closest(x: number): { day: number; dist: number } {
    const { start, spacing, boothW, playerX } = this.#m;
    const idx = Math.round((x + playerX - start - boothW / 2) / spacing);
    const day = Math.max(1, Math.min(config.days, idx + 1));
    return { day, dist: Math.abs(start + (day - 1) * spacing + boothW / 2 - (x + playerX)) };
  }

  #layout(): void {
    const width = this.clientWidth;
    const height = this.clientHeight;
    if (!width || !height) return;
    const keep = this.#near || this.#focus;
    const deck = height < 520 ? 72 : 112;
    const scale = Math.max(0.45, Math.min(1, (height - deck - 40) / 480));
    const spacing = Math.round(config.boothSpacing * scale);
    const boothW = config.boothWidth * scale;
    const playerX = width * config.playerAnchor;
    const start = Math.max(24, Math.round(playerX - boothW / 2));
    this.#m = { deck, scale, spacing, boothW, playerX, start };

    const trackW = Math.ceil(start + (config.days - 1) * spacing + boothW / 2 - playerX + width + 24);
    this.style.setProperty('--deck-h', `${deck}px`);
    this.style.setProperty('--anchor', `${config.playerAnchor * 100}%`);
    this.style.setProperty('--booth-scale', scale.toFixed(3));
    this.style.setProperty('--spacing', `${spacing}px`);
    this.style.setProperty('--start', `${start}px`);
    this.#track.style.width = `${trackW}px`;
    this.style.setProperty('--track-w', `${trackW}px`);

    const layers: Layer[] = buildScenery(trackW, width);
    this.#scenery.replaceChildren(...layers.map((l) => l.el));
    if (keep) this.#scroller.scrollLeft = this.#targetFor(keep);
    this.#lastX = Number.NaN;
    this.#kick();
    this.#markReady();
  }

  #kick(): void {
    if (!this.#raf) this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }

  #frame(time: number): void {
    this.#raf = 0;
    const x = this.#scroller.scrollLeft;
    if (x !== this.#lastX) {
      const dx = Number.isNaN(this.#lastX) ? 0 : x - this.#lastX;
      this.style.setProperty('--scroll', x.toFixed(1));
      if (dx !== 0) {
        this.player.move(dx, time);
        this.#lastMove = time;
      }
      this.#lastX = x;
      this.#updateNear(x);
      if (dx !== 0) {
        const { start, spacing, boothW, playerX, scale } = this.#m;
        this.#npcs.update({
          px: x + playerX,
          start,
          spacing,
          boothW,
          scale,
          /* Moving and jumping at once is hard on every input, so obstacles are always auto-hopped. */
          auto: true,
          airborne: this.player.airborne,
        });
        const surferX = start + config.santaCruz.surferAt * spacing + boothW / 2;
        this.#santaCruz.surferNear(Math.abs(x + playerX - surferX) < spacing * 0.6);
      }
    }
    if (time - this.#lastMove < IDLE_MS) this.#kick();
    else this.player.idle();
  }

  #updateNear(x: number): void {
    const { day, dist } = this.#closest(x);
    const near = dist < this.#m.spacing * 0.45 ? day : 0;
    if (near === this.#near) return;
    if (this.#near) this.#booths.get(this.#near)?.removeAttribute('near');
    if (near) this.#booths.get(near)?.setAttribute('near', '');
    this.#near = near;
    if (near) sfx('tick');
    this.#santaCruz.atEnd(near === config.days);
    /* Made it to the client: celebrate with a 360 */
    if (near === config.days && this.#lastMove > 0) window.setTimeout(() => this.#celebrate(), 250);
  }

  /** 360 at the client; waits out an auto-hop if one is mid-air (trick() returns the landing). */
  #celebrate(): void {
    const go = (): Promise<void> => this.player.trick('three-sixty');
    void (this.player.airborne ? this.player.trick('ollie', false).then(go) : go());
  }

    #onWheel(e: WheelEvent): void {
    if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    e.preventDefault();
    this.#tween?.kill();
    this.#scroller.scrollLeft += e.deltaY;
  }

  #onKey(e: KeyboardEvent): void {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -config.days, End: config.days };
    const delta = keys[e.key];
    if (delta === undefined || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    this.step(delta);
  }

  /** Up arrow does what tapping the skater does, from anywhere on the page: 1×, 2×, 3× for tricks and to jump obstacles. */
  #onJumpKey = (e: KeyboardEvent): void => {
    if (e.key !== 'ArrowUp' || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (document.querySelector('dialog[open]')) return;
    if ((e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    if (!e.repeat) this.player.tap();
  };

  #onFocus(e: FocusEvent): void {
    if (this.#quietFocus) return;
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.bw-booth__hit');
    const day = Number(btn?.dataset.day);
    if (day) void this.glideTo(day);
  }
}

customElements.define('bw-world', BwWorld);

declare global {
  interface HTMLElementTagNameMap {
    'bw-world': BwWorld;
  }
}
