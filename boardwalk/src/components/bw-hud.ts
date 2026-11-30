import { gsap } from 'gsap';
import { config } from '../config.js';
import { DAYS } from '../data/days.js';
import { emit, h, pad2 } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { quizPref } from '../lib/quiz-pref.js';
import { store } from '../lib/store.js';
import { formatCountdown, nextDoor } from '../lib/time.js';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** NES-style status bar: progress, next-door countdown, install, prize. */
export class BwHud extends HTMLElement {
  #open!: HTMLElement;
  #stars!: HTMLElement;
  #meter!: HTMLProgressElement;
  #countLabel!: HTMLElement;
  #count!: HTMLTimeElement;
  #install!: HTMLButtonElement;
  #reward!: HTMLButtonElement;
  #toast!: HTMLElement;
  #live!: HTMLElement;
  #deferred: InstallPromptEvent | null = null;
  #ticker = 0;
  #toastTween: gsap.core.Timeline | null = null;

  connectedCallback(): void {
    if (this.#open) return;
    this.#open = h('dd', {});
    this.#stars = h('dd', {});
    this.#meter = h('progress', { class: 'bw-hud__meter', max: config.days, value: 0, 'aria-label': `Trivia answered toward the ${config.reward.product} prize` });
    this.#countLabel = h('dt', {}, 'Next door');
    this.#count = h('time', {});
    this.#install = h('button', { type: 'button', class: 'nes-btn nes-btn--small', hidden: true }, 'Install');
    this.#reward = h('button', { type: 'button', class: 'nes-btn nes-btn--small nes-btn--primary bw-hud__reward', hidden: true }, '★ Claim prize');
    this.#toast = h('p', { class: 'bw-hud__toast nes-box', 'aria-hidden': 'true' });
    // Quiz switch: the ON/OFF word and the pressed look carry the state, not colour alone.
    const quizState = h('span', { class: 'bw-hud__quiz-state', 'aria-hidden': 'true' });
    const quiz = h(
      'button',
      { type: 'button', class: 'nes-btn nes-btn--small bw-hud__quiz', role: 'switch', title: 'Off: locked booths open early without a question' },
      'Quiz ',
      quizState,
    );
    const paintQuiz = (on: boolean): void => {
      quiz.setAttribute('aria-checked', String(on));
      quizState.textContent = on ? 'ON' : 'OFF';
    };
    paintQuiz(quizPref.on);
    quiz.addEventListener('click', () => quizPref.set(!quizPref.on));
    quizPref.subscribe(paintQuiz);
    this.#live = h('p', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite' });

    this.append(
      h(
        'header',
        { class: 'bw-hud' },
        h('p', { class: 'bw-hud__brand' }, h('span', { class: 'bw-hud__logo' }, config.title), h('span', { class: 'bw-hud__by' }, `${config.owner} · a year in design + code`)),
        h(
          'dl',
          { class: 'bw-hud__stats' },
          h('div', {}, h('dt', {}, 'Open'), this.#open),
          h('div', {}, h('dt', {}, '★ Trivia'), this.#stars, this.#meter),
          h('div', {}, this.#countLabel, h('dd', {}, this.#count)),
        ),
        h('div', { class: 'bw-hud__actions' }, quiz, this.#install, this.#reward),
      ),
      this.#toast,
      this.#live,
    );

    this.#reward.addEventListener('click', () => emit(this, 'bw:reward', null));
    this.#install.addEventListener('click', () => void this.#promptInstall());
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.#deferred = e as InstallPromptEvent;
      this.#install.hidden = false;
    });
    window.addEventListener('appinstalled', () => {
      this.#install.hidden = true;
    });
    store.addEventListener('change', () => this.refresh());
    this.refresh();
    this.#ticker = window.setInterval(() => this.#tick(), 1000);
  }

  disconnectedCallback(): void {
    clearInterval(this.#ticker);
  }

  refresh(): void {
    const open = DAYS.filter((d) => store.isOpen(d.day)).length;
    this.#open.textContent = `${pad2(open)}/${config.days}`;
    this.#stars.textContent = `${pad2(store.answeredCount)}/${config.days}`;
    this.#meter.value = store.answeredCount;
    this.#reward.hidden = !store.complete;
    this.#tick();
  }

  toast(message: string): void {
    this.#toast.textContent = message;
    this.#live.textContent = message;
    this.#toastTween?.kill();
    if (reducedMotion()) {
      this.#toast.dataset.show = '';
      window.setTimeout(() => delete this.#toast.dataset.show, 4000);
      return;
    }
    this.#toast.dataset.show = '';
    this.#toastTween = gsap
      .timeline({ onComplete: () => delete this.#toast.dataset.show })
      .fromTo(this.#toast, { yPercent: 140 }, { yPercent: 0, duration: 0.35, ease: 'steps(5)' })
      .to(this.#toast, { yPercent: 140, duration: 0.3, ease: 'steps(5)' }, '+=3.6');
  }

  #tick(): void {
    const next = nextDoor();
    if (!next) {
      this.#countLabel.textContent = 'All open';
      this.#count.textContent = 'Happy holidays';
      this.#count.removeAttribute('datetime');
      return;
    }
    this.#countLabel.textContent = `Dec ${pad2(next.day)} in`;
    this.#count.textContent = formatCountdown(next.ms);
  }

  async #promptInstall(): Promise<void> {
    const evt = this.#deferred;
    if (!evt) return;
    this.#deferred = null;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    if (outcome === 'accepted') this.#install.hidden = true;
  }
}

customElements.define('bw-hud', BwHud);

declare global {
  interface HTMLElementTagNameMap {
    'bw-hud': BwHud;
  }
  interface HTMLElementEventMap {
    'bw:reward': CustomEvent<null>;
  }
}
