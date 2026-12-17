import { config } from '../config.js';
import { DAYS } from '../data/days.js';
import { h, pad2 } from '../lib/dom.js';
import { EGGS } from '../lib/eggs.js';
import { quizPref } from '../lib/quiz-pref.js';
import { store } from '../lib/store.js';
import { msUntilNextMidnight, skyPhase, unlockedThrough } from '../lib/time.js';
import './bw-hud.js';
import './bw-world.js';
import './bw-trivia.js';
import './bw-showcase.js';
import './bw-reward.js';
import { BwIntro } from './bw-intro.js';
import type { BwHud } from './bw-hud.js';
import type { BwReward } from './bw-reward.js';
import type { BwShowcase } from './bw-showcase.js';
import type { BwTrivia } from './bw-trivia.js';
import type { BwWorld } from './bw-world.js';
import { sfx } from '../lib/sound/sfx.js';
import { soundSwitch } from '../lib/sound/switch.js';
import { creditsButton, creditsDialog } from '../lib/credits.js';

const HOUR_MS = 3_600_000;

/** Orchestrates the boardwalk: arrival, midnight unlocks, booth flow, prize. */
export class BwApp extends HTMLElement {
  #hud!: BwHud;
  #world!: BwWorld;
  #trivia!: BwTrivia;
  #showcase!: BwShowcase;
  #reward!: BwReward;
  #busy = false;
  #through = 0;
  #timer = 0;

  connectedCallback(): void {
    if (this.#hud) return;
    this.#hud = document.createElement('bw-hud');
    this.#world = document.createElement('bw-world');
    this.#trivia = document.createElement('bw-trivia');
    this.#showcase = document.createElement('bw-showcase');
    this.#reward = document.createElement('bw-reward');

    const controls = h(
      'nav',
      { class: 'bw-controls', 'aria-label': 'Boardwalk controls' },
      h('button', { type: 'button', class: 'nes-btn', 'aria-label': 'Skate to previous booth', onclick: () => this.#world.step(-1) }, '◀'),
      h(
        'p',
        { class: 'bw-controls__hint' },
        h('span', { class: 'bw-controls__fine' }, h('kbd', {}, '◀'), ' ', h('kbd', {}, '▶'), ' skate · ', h('kbd', {}, '▲'), ' jump · ', h('kbd', {}, 'Enter'), ' open booth'),
        h('span', { class: 'bw-controls__coarse' }, 'Swipe to skate'),
        // Under 420px this clause gives its room to Sound and Credits; the tip is in Credits.
        h('span', { class: 'bw-controls__tricks' }, ' · tap the skater 1×, 2×, 3× for tricks'),
      ),
      // Narrow phones have no header room, so their Sound switch and Credits button sit here.
      soundSwitch('bw-controls__sound'),
      creditsButton('bw-controls__credits'),
      h('button', { type: 'button', class: 'nes-btn', 'aria-label': 'Skate to next booth', onclick: () => this.#world.step(1) }, '▶'),
    );
    const main = h(
      'main',
      { class: 'bw-app__main', 'aria-labelledby': 'bw-title' },
      h('h1', { id: 'bw-title', class: 'visually-hidden' }, `${config.title}: ${config.owner}’s advent calendar of design and development work`),
      this.#world,
      controls,
    );
    this.replaceChildren(this.#hud, main, this.#trivia, this.#showcase, this.#reward, creditsDialog());
    const intro = BwIntro.shouldShow() ? document.createElement('bw-intro') : null;
    if (intro) this.append(intro);

    this.addEventListener('bw:activate', (e) => void this.#activate(e.detail.day));
    this.addEventListener('bw:answer', (e) => {
      store.recordAnswer(e.detail.day, e.detail.choice, e.detail.correct);
      void this.#world.refresh();
    });
    this.addEventListener('bw:bonus', (e) => void this.#bonus(e.detail.day));
    this.addEventListener('bw:reward', () => this.#reward.open());
    this.addEventListener('bw:egg', (e) => {
      const egg = EGGS.find((x) => x.id === e.detail.id);
      if (!egg || !store.findEgg(egg.id)) return;
      // First find: a reward jingle after the egg's own sound.
      sfx('egg', 0.6);
      this.#hud.toast(`Easter egg ${store.eggCount}/${EGGS.length}: ${egg.found}`);
    });
    const applyQuiz = (on: boolean): void => void (document.documentElement.dataset.quiz = on ? 'on' : 'off');
    applyQuiz(quizPref.on);
    quizPref.subscribe((on) => {
      applyQuiz(on);
      void this.#world.refresh();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.#tick();
    });

    this.#through = unlockedThrough();
    this.dataset.sky = skyPhase();
    requestAnimationFrame(() => void (intro ? intro.play() : Promise.resolve()).then(() => this.#arrive()));
    this.#schedule();
  }

  /** First visit of a new day: skate to today's booth and roll its shutter up. */
  async #arrive(): Promise<void> {
    const today = this.#through;
    const fresh = today >= 1 && store.lastArrival < today && !store.isEarly(today);
    await this.#world.ready;
    await this.#world.refresh({ hold: fresh ? today : 0 });
    if (!fresh) {
      this.#world.jumpTo(Math.max(1, today || 1));
      return;
    }
    this.#world.jumpTo(Math.max(1, store.lastArrival || 1));
    await this.#world.glideTo(today);
    await this.#world.refresh({ animate: true });
    store.setArrival(today);
    this.#hud.toast(`Dec ${pad2(today)} is open: ${DAYS[today - 1]?.venue ?? 'new booth'}.`);
  }

  async #activate(day: number): Promise<void> {
    if (this.#busy) return;
    this.#busy = true;
    try {
      await this.#world.glideTo(day);
      await this.#world.player.ollie();
      if (!store.isOpen(day)) {
        // Quiz off: the booth opens early without a question.
        const outcome = quizPref.on ? await this.#trivia.ask(day, 'gate') : { answered: true, proceed: true };
        if (!outcome.answered) return;
        store.unlockEarly(day);
        await this.#world.refresh({ animate: true });
        if (this.#maybeReward() || !outcome.proceed) return;
      }
      const booth = this.#world.booth(day);
      store.markSeen(day);
      void this.#world.refresh();
      await this.#showcase.open(day, booth.screen, booth.button);
    } finally {
      this.#busy = false;
    }
  }

  async #bonus(day: number): Promise<void> {
    await this.#trivia.ask(day, 'bonus');
    this.#showcase.refreshBonus();
    this.#maybeReward();
  }

  #maybeReward(): boolean {
    if (!store.complete || store.rewardShown) return false;
    this.#reward.open();
    return true;
  }

  #tick(): void {
    this.dataset.sky = skyPhase();
    const through = unlockedThrough();
    if (through > this.#through) {
      this.#through = through;
      void this.#world.refresh({ animate: true });
      store.setArrival(through);
      this.#hud.toast(`Midnight in Denver: Dec ${pad2(through)} just opened.`);
      if (!this.#busy && !this.#showcase.isOpen) void this.#world.glideTo(through);
    }
    this.#hud.refresh();
    this.#schedule();
  }

  /** Wake just after the next Denver midnight (hourly at most, for the sky). */
  #schedule(): void {
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.#tick(), Math.min(msUntilNextMidnight() + 500, HOUR_MS));
  }
}

customElements.define('bw-app', BwApp);

declare global {
  interface HTMLElementTagNameMap {
    'bw-app': BwApp;
  }
}
