import { h } from './dom.js';
import { drawFoam, drawWave, KELP, LIP_Y, sprite, STAR, SURFER, TROUGH_Y, VIEW_H, VIEW_W, type Sprite } from './surf-art.js';
import { sfx } from './sound/sfx.js';

/**
 * SURF easter egg: a 20 second surfing round in a modal dialog. Ride the
 * face ahead of the whitewater; high on the face is faster, low is slower.
 * Grab sea stars, dodge kelp. Keyboard (arrows / WASD) or touch (drag).
 */
const ROUND_S = 20;
const BEST_KEY = 'bw26:surf-best';

type Kind = 'kelp' | 'star';
interface Thing {
  kind: Kind;
  x: number;
  y: number;
  hit: boolean;
}
type Phase = 'ready' | 'riding' | 'done';

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* storage blocked: best score just isn't kept */
  }
}

export class SurfGame {
  readonly el: HTMLDialogElement;
  #canvas = h('canvas', { class: 'bw-surf__canvas', width: VIEW_W, height: VIEW_H, role: 'img', 'aria-label': 'Surfer riding a wave ahead of the whitewater' });
  #score = h('span', { class: 'bw-surf__score' }, '0');
  #time = h('span', { class: 'bw-surf__time' }, String(ROUND_S));
  #banner = h('p', { class: 'bw-surf__banner' });
  #status = h('p', { class: 'bw-surf__status', 'aria-live': 'polite' });
  #again = h('button', { type: 'button', class: 'nes-btn bw-surf__again', onclick: () => this.#start() }, 'Ride again');
  #g: CanvasRenderingContext2D | null;
  #art: Record<'surfer' | Kind, Sprite>;
  #keys = new Set<string>();
  #target: { x: number; y: number } | null = null;
  #things: Thing[] = [];
  #phase: Phase = 'ready';
  #raf = 0;
  #last = 0;
  #t = 0;
  #scroll = 0;
  #foam = 0;
  #px = 0;
  #py = 0;
  #flash = 0;
  #points = 0;
  #spawn = 0;

  constructor() {
    this.#g = this.#canvas.getContext('2d');
    this.#art = { surfer: sprite(SURFER), kelp: sprite(KELP), star: sprite(STAR) };
    this.el = h(
      'dialog',
      { class: 'bw-surf', 'aria-labelledby': 'bw-surf-title' },
      h('header', { class: 'bw-surf__hud' }, h('h2', { id: 'bw-surf-title', class: 'bw-surf__title' }, 'SURF’S UP!'), h('span', {}, 'Score ', this.#score), h('span', {}, 'Time ', this.#time)),
      h('div', { class: 'bw-surf__stage' }, this.#canvas, this.#banner),
      h('p', { class: 'bw-surf__help' }, '▲▼ carve · ◀▶ trim · drag on touch. High on the face is faster. Stay ahead of the whitewater, grab sea stars, dodge kelp.'),
      this.#status,
      h('footer', { class: 'bw-surf__actions' }, this.#again, h('button', { type: 'button', class: 'nes-btn', onclick: () => this.el.close() }, 'Back to the boardwalk')),
    );
    this.el.addEventListener('keydown', (e) => this.#onKey(e, true));
    this.el.addEventListener('keyup', (e) => this.#onKey(e, false));
    this.el.addEventListener('close', () => this.#stop());
    this.#canvas.addEventListener('pointerdown', (e) => this.#aim(e));
    this.#canvas.addEventListener('pointermove', (e) => {
      if (e.buttons || e.pointerType === 'touch') this.#aim(e);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) this.#canvas.addEventListener(type, () => (this.#target = null));
  }

  get open(): boolean {
    return this.el.open;
  }

  /** Opens the dialog and starts a round. */
  play(): void {
    if (!this.el.isConnected) document.body.append(this.el);
    if (!this.el.open) this.el.showModal();
    this.#start();
  }

  #start(): void {
    this.#stop();
    this.#phase = 'ready';
    this.#t = -1.2;
    this.#foam = 18;
    this.#px = 120;
    this.#py = LIP_Y + 26;
    this.#things = [];
    this.#points = 0;
    this.#spawn = 0;
    this.#flash = 0;
    this.#banner.textContent = 'READY?';
    this.#status.textContent = '';
    this.#again.hidden = true;
    sfx('start');
    this.#canvas.focus?.();
    this.#last = performance.now();
    this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }

  #stop(): void {
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
    this.#keys.clear();
  }

  #onKey(e: KeyboardEvent, down: boolean): void {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) {
      if (down && this.#phase === 'done' && (k === 'Enter' || k === ' ') && e.target === this.el) this.#start();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (down) this.#keys.add(k);
    else this.#keys.delete(k);
  }

  #aim(e: PointerEvent): void {
    const r = this.#canvas.getBoundingClientRect();
    this.#target = { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H };
  }

  #frame(now: number): void {
    const dt = Math.min(0.05, (now - this.#last) / 1000);
    this.#last = now;
    this.#t += dt;
    if (this.#phase === 'ready' && this.#t >= 0) {
      this.#phase = 'riding';
      this.#banner.textContent = '';
    }
    if (this.#phase === 'riding') this.#step(dt);
    this.#draw();
    if (this.#phase !== 'done') this.#raf = requestAnimationFrame((t) => this.#frame(t));
  }

  #step(dt: number): void {
    const held = (a: string, b: string): number => (this.#keys.has(a) || this.#keys.has(b) ? 1 : 0);
    let vy = (held('ArrowDown', 's') - held('ArrowUp', 'w')) * 70;
    let vx = (held('ArrowRight', 'd') - held('ArrowLeft', 'a')) * 45;
    if (this.#target) {
      vy = Math.max(-70, Math.min(70, (this.#target.y - this.#py) * 4));
      vx = Math.max(-45, Math.min(45, (this.#target.x - this.#px) * 3));
    }
    /* High on the face is the fast line; low is where the wave dies */
    const height = 1 - (this.#py - LIP_Y) / (TROUGH_Y - LIP_Y);
    const speed = 50 + height * 70;
    this.#scroll += speed * dt;
    this.#py = Math.max(LIP_Y + 4, Math.min(TROUGH_Y - 8, this.#py + vy * dt));
    this.#px = Math.max(0, Math.min(VIEW_W - 16, this.#px + (vx + (height - 0.45) * 30) * dt));
    this.#foam = Math.min(110, this.#foam + (1.6 + this.#t * 0.08) * dt);
    this.#points += speed * dt * 0.2;

    this.#spawn -= dt;
    if (this.#spawn <= 0) {
      this.#spawn = 0.55 + Math.random() * 0.5;
      this.#things.push({ kind: Math.random() < 0.55 ? 'kelp' : 'star', x: VIEW_W + 8, y: LIP_Y + 6 + Math.random() * (TROUGH_Y - LIP_Y - 18), hit: false });
    }
    for (const t of this.#things) {
      t.x -= speed * dt;
      if (t.hit || Math.abs(t.x - this.#px - 6) > 8 || Math.abs(t.y - this.#py + 4) > 7) continue;
      t.hit = true;
      sfx(t.kind);
      if (t.kind === 'star') this.#points += 50;
      else {
        this.#px -= 18;
        this.#flash = 0.4;
      }
    }
    this.#things = this.#things.filter((t) => t.x > -10 && !(t.hit && t.kind === 'star'));
    this.#flash = Math.max(0, this.#flash - dt);

    const score = Math.round(this.#points);
    this.#score.textContent = String(score);
    this.#time.textContent = String(Math.max(0, Math.ceil(ROUND_S - this.#t)));
    if (this.#px < this.#foam + 2) this.#end(score, 'WIPEOUT!');
    else if (this.#t >= ROUND_S) this.#end(score, 'NICE RIDE!');
  }

  #end(score: number, title: string): void {
    this.#phase = 'done';
    sfx(title === 'WIPEOUT!' ? 'wipeout' : 'fanfare');
    const best = readBest();
    if (score > best) saveBest(score);
    this.#banner.textContent = title;
    this.#status.textContent = `${title} Score ${score}. ${score > best ? 'New best!' : `Best ${best}.`}`;
    this.#again.hidden = false;
    this.#again.focus();
  }

  #draw(): void {
    const g = this.#g;
    if (!g) return;
    g.imageSmoothingEnabled = false;
    drawWave(g, this.#scroll);
    for (const t of this.#things) {
      const art = this.#art[t.kind];
      g.globalAlpha = t.hit ? 0.4 : 1;
      g.drawImage(art, Math.round(t.x - art.width / 2), Math.round(t.y - art.height / 2));
    }
    g.globalAlpha = 1;
    const s = this.#art.surfer;
    const blink = this.#flash > 0 && Math.floor(this.#flash * 20) % 2 === 0;
    if (!blink) g.drawImage(s, Math.round(this.#px), Math.round(this.#py - s.height + 2));
    drawFoam(g, this.#foam, Math.floor(this.#scroll));
  }
}
