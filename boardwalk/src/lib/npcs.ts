import { gsap } from 'gsap';
import { config } from '../config.js';
import { h } from './dom.js';
import { reducedMotion } from './motion.js';
import { pixelSvg } from './pixel.js';
import { BOARDWALK_PALETTE } from './boardwalk-palette.js';
import { GULL, GULL_FLY, SEA_LION, SEA_LION_BARK, STROLLER, TRASH } from './obstacle-art.js';
import { WORKER } from './sprites.js';

export type NpcKind = 'trash' | 'gull' | 'worker' | 'stroller' | 'sealion';

interface Npc {
  kind: NpcKind;
  slot: number;
  el: HTMLElement;
  sprite: HTMLElement;
  bubble: HTMLElement;
  hit: boolean;
  inside: boolean;
  roll: gsap.core.Tween | null;
}

/** World-space snapshot from bw-world, all in CSS px. */
export interface NpcContext {
  px: number;
  start: number;
  spacing: number;
  boothW: number;
  scale: number;
  /** The skater auto-hops obstacles (bw-world always sets this; false would make them bonk). */
  auto: boolean;
  airborne: boolean;
}

export interface NpcHooks {
  hop(): void;
  bonk(): void;
  cleared(): void;
}

const KINDS: readonly NpcKind[] = ['trash', 'gull', 'worker', 'stroller', 'sealion'];
/** Kinds that can fill the extra slots; the sea lion appears once per visit. */
const FILLERS: readonly NpcKind[] = ['trash', 'gull', 'worker', 'stroller'];
const COUNT = 10;
const LINES: Readonly<Record<NpcKind, string>> = { trash: 'CLANG!', gull: 'SQUAWK!', worker: 'HEY! WATCH IT!', stroller: 'WHOA!', sealion: 'ARF! ARF!' };
const HALF: Readonly<Record<NpcKind, number>> = { trash: 18, gull: 16, worker: 28, stroller: 24, sealion: 22 };
/** The worker uses the original four-pixel grid. The redrawn encounters use two. */
const SCALE: Readonly<Record<NpcKind, number>> = { trash: 2, gull: 2, worker: 4, stroller: 2, sealion: 2 };
const SPRITES: Readonly<Record<NpcKind, readonly (readonly string[])[]>> = {
  trash: [TRASH],
  gull: [GULL, GULL_FLY],
  worker: [WORKER],
  stroller: [STROLLER],
  sealion: [SEA_LION, SEA_LION_BARK],
};

function shuffle<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j] as T, list[i] as T];
  }
  return list;
}

/**
 * Random boardwalk NPCs and obstacles, re-rolled every visit. Decorative for
 * assistive tech: they never block navigation, they only cause a harmless bonk.
 */
export class Npcs {
  readonly el = h('div', { class: 'bw-npcs', 'aria-hidden': 'true' });
  #list: Npc[] = [];
  #hooks: NpcHooks;

  constructor(hooks: NpcHooks) {
    this.#hooks = hooks;
    const slots = shuffle(Array.from({ length: config.days - 1 }, (_, i) => i + 0.5).filter((s) => s !== config.santaCruz.surferAt)).slice(0, COUNT).sort((a, b) => a - b);
    const kinds = shuffle([...KINDS, ...Array.from({ length: COUNT - KINDS.length }, () => FILLERS[Math.floor(Math.random() * FILLERS.length)] ?? 'trash')]);
    slots.forEach((slot, i) => this.#add(kinds[i] ?? 'trash', slot));
  }

  update(ctx: NpcContext): void {
    for (const npc of this.#list) {
      const ox = ctx.start + npc.slot * ctx.spacing + ctx.boothW / 2 + Number(gsap.getProperty(npc.sprite, 'x')) * ctx.scale;
      const dist = ctx.px - ox;
      const far = Math.abs(dist) > 650 * ctx.scale;

      if (npc.kind === 'gull') {
        if (!npc.hit && Math.abs(dist) < 150 * ctx.scale) this.#flyAway(npc, dist);
        else if (npc.hit && far) this.#reset(npc);
        continue;
      }

      const reach = (HALF[npc.kind] + 14 + (ctx.auto ? 70 : 0)) * ctx.scale;
      const overlap = Math.abs(dist) < reach;
      if (overlap && !npc.inside) {
        npc.inside = true;
        if (npc.hit) continue;
        if (ctx.auto) this.#hooks.hop();
        else if (ctx.airborne) this.#hooks.cleared();
        else {
          this.#hooks.bonk();
          this.#react(npc, dist < 0 ? 1 : -1);
        }
      } else if (!overlap) {
        npc.inside = false;
        if (npc.hit && far) this.#reset(npc);
      }
    }
  }

  #add(kind: NpcKind, slot: number): void {
    const frames = SPRITES[kind].map((grid, i) => pixelSvg(grid, {
      scale: SCALE[kind],
      palette: kind === 'worker' ? undefined : BOARDWALK_PALETTE,
      className: i === 0 ? 'bw-npc__frame' : 'bw-npc__frame is-off',
    }));
    const sprite = h('span', { class: 'bw-npc__sprite' }, ...frames);
    const bubble = h('span', { class: 'bw-npc__bubble' }, LINES[kind]);
    const el = h('span', { class: `bw-npc bw-npc--${kind}` }, bubble, sprite);
    el.style.setProperty('--o', String(slot));
    this.el.append(el);
    const npc: Npc = { kind, slot, el, sprite, bubble, hit: false, inside: false, roll: null };
    this.#list.push(npc);
    this.#idle(npc);
  }

  /** Runaway stroller drifts back and forth on its own. */
  #idle(npc: Npc): void {
    if (npc.kind !== 'stroller' || reducedMotion()) return;
    npc.roll = gsap.fromTo(
      npc.sprite,
      { x: -50 },
      { x: 50, duration: 2.6 + Math.random() * 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random() * 2 },
    );
  }

  #say(npc: Npc): void {
    gsap.killTweensOf(npc.bubble);
    gsap
      .timeline()
      .fromTo(npc.bubble, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: reducedMotion() ? 0 : 0.15 })
      .to(npc.bubble, { opacity: 0, duration: 0.25 }, '+=0.9');
  }

  #react(npc: Npc, push: number): void {
    npc.hit = true;
    this.#say(npc);
    if (npc.kind === 'sealion') this.#frame(npc, 1);
    if (reducedMotion()) return;
    npc.roll?.kill();
    const s = npc.sprite;
    if (npc.kind === 'trash') {
      gsap.to(s, { rotation: 80 * push, transformOrigin: '50% 100%', duration: 0.45, ease: 'bounce.out' });
    } else if (npc.kind === 'stroller') {
      gsap.to(s, { x: `+=${90 * push}`, rotation: 6 * push, transformOrigin: '50% 100%', duration: 0.7, ease: 'power2.out' });
    } else {
      gsap.fromTo(s, { x: -3 }, { x: 3, duration: 0.05, repeat: 7, yoyo: true, ease: 'steps(1)', onComplete: () => gsap.set(s, { x: 0 }) });
    }
  }

  #flyAway(npc: Npc, dist: number): void {
    npc.hit = true;
    this.#say(npc);
    const [stand, fly] = npc.sprite.querySelectorAll('svg');
    stand?.classList.add('is-off');
    fly?.classList.remove('is-off');
    const away = dist < 0 ? 1 : -1;
    if (reducedMotion()) {
      gsap.set(npc.sprite, { opacity: 0 });
      return;
    }
    gsap.to(npc.sprite, { x: 220 * away, y: -320, opacity: 0, duration: 1.4, ease: 'power1.in' });
  }

  #reset(npc: Npc): void {
    npc.hit = false;
    npc.inside = false;
    gsap.killTweensOf(npc.sprite);
    gsap.set(npc.sprite, { clearProps: 'transform,opacity' });
    this.#frame(npc, 0);
    this.#idle(npc);
  }

  /** Shows one frame of a multi-frame NPC (gull flight, sea lion bark). */
  #frame(npc: Npc, index: number): void {
    npc.sprite.querySelectorAll('svg').forEach((svg, i) => svg.classList.toggle('is-off', i !== index));
  }
}
