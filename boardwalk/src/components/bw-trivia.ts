import { gsap } from 'gsap';
import { config } from '../config.js';
import { DAYS } from '../data/days.js';
import { TRIVIA, type TriviaQuestion } from '../data/trivia.js';
import { emit, h, pad2 } from '../lib/dom.js';
import { mulberry32, reducedMotion } from '../lib/motion.js';
import { store } from '../lib/store.js';
import { daysUntil } from '../lib/time.js';
import { sfx } from '../lib/sound/sfx.js';

export type TriviaMode = 'gate' | 'bonus';
export interface TriviaOutcome {
  answered: boolean;
  proceed: boolean;
}
export interface AnswerDetail {
  day: number;
  choice: number;
  correct: boolean;
}

/** Stable per-day answer order so the correct option isn't always first. */
function order(q: TriviaQuestion): number[] {
  const rand = mulberry32(q.day * 7919);
  return q.choices.map((_, i) => ({ i, k: rand() })).sort((a, b) => a.k - b.k).map((o) => o.i);
}

/** Laws of UX trivia gate (locked booths) and bonus round (open booths). */
export class BwTrivia extends HTMLElement {
  #dialog!: HTMLDialogElement;
  #resolve: ((o: TriviaOutcome) => void) | null = null;
  #outcome: TriviaOutcome = { answered: false, proceed: false };

  connectedCallback(): void {
    if (this.#dialog) return;
    this.#dialog = h('dialog', { class: 'bw-trivia nes-box', 'aria-labelledby': 'bw-trivia-title' });
    this.#dialog.addEventListener('close', () => {
      this.#resolve?.(this.#outcome);
      this.#resolve = null;
    });
    this.append(this.#dialog);
  }

  ask(day: number, mode: TriviaMode): Promise<TriviaOutcome> {
    const q = TRIVIA.find((t) => t.day === day);
    if (!q) return Promise.resolve({ answered: false, proceed: true });
    this.#outcome = { answered: store.isAnswered(day), proceed: false };
    if (store.isAnswered(day)) this.#renderResult(q, mode);
    else this.#renderQuestion(q, mode);
    this.#dialog.showModal();
    sfx('prompt');
    return new Promise((resolve) => {
      this.#resolve = resolve;
    });
  }

  #renderQuestion(q: TriviaQuestion, mode: TriviaMode): void {
    const entry = DAYS[q.day - 1];
    const wait = daysUntil(q.day);
    const eyebrow = mode === 'gate' ? `DEC ${pad2(q.day)} · BOOTH LOCKED` : `DEC ${pad2(q.day)} · BONUS ROUND`;
    const title = mode === 'gate' ? 'Skate in early?' : 'Booth game';
    const intro =
      mode === 'gate'
        ? `${entry?.venue ?? 'This booth'} opens in ${wait} ${wait === 1 ? 'day' : 'days'}. Answer one Laws of UX question to go in now. Right or wrong, you’re in.`
        : 'Optional. Every answer counts toward the prize.';

    const options = order(q).map((i) =>
      h(
        'label',
        { class: 'bw-trivia__option' },
        h('input', { type: 'radio', name: 'choice', value: i, required: true }),
        h('span', {}, q.choices[i] ?? ''),
      ),
    );
    const form = h(
      'form',
      { class: 'bw-trivia__form' },
      h('fieldset', {}, h('legend', { class: 'bw-trivia__prompt' }, q.prompt), ...options),
      h(
        'div',
        { class: 'bw-trivia__actions' },
        h('button', { type: 'button', class: 'nes-btn', value: 'cancel', onclick: () => this.#dialog.close() }, mode === 'gate' ? 'Not yet' : 'Skip'),
        h('button', { type: 'submit', class: 'nes-btn nes-btn--primary' }, 'Lock it in ▶'),
      ),
    );
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const picked = new FormData(form).get('choice');
      if (picked === null) return;
      const choice = Number(picked);
      const correct = choice === q.answer;
      sfx(correct ? 'correct' : 'nice-try');
      emit<AnswerDetail>(this, 'bw:answer', { day: q.day, choice, correct });
      this.#outcome.answered = true;
      this.#renderResult(q, mode);
    });

    this.#dialog.replaceChildren(
      h('p', { class: 'bw-trivia__eyebrow' }, eyebrow),
      h('h2', { id: 'bw-trivia-title', class: 'bw-trivia__title' }, title),
      h('p', { class: 'bw-trivia__intro' }, intro),
      h('p', { class: 'bw-trivia__prize' }, `★ ${store.answeredCount}/${config.days} answered. Answer all ${config.days} to win ${config.reward.offer}.`),
      form,
    );
  }

  #renderResult(q: TriviaQuestion, mode: TriviaMode): void {
    const answer = store.answer(q.day);
    const correct = answer?.correct ?? false;
    const lawHref = new URL(`${q.slug}/`, config.lawsUrl).href;
    const heading = h('h2', { id: 'bw-trivia-title', class: 'bw-trivia__verdict', tabindex: -1 }, correct ? 'Nailed it!' : 'Nice try!');
    const proceed = h(
      'button',
      { type: 'button', class: 'nes-btn nes-btn--primary' },
      mode === 'gate' ? 'Enter booth ▶' : 'Back to booth ▶',
    );
    proceed.addEventListener('click', () => {
      this.#outcome.proceed = true;
      this.#dialog.close();
    });

    this.#dialog.replaceChildren(
      h('p', { class: 'bw-trivia__eyebrow' }, `DEC ${pad2(q.day)} · ${correct ? 'CORRECT' : 'ANSWER'}`),
      heading,
      h('p', { class: 'bw-trivia__answer' }, 'The answer: ', h('strong', {}, q.law), '.'),
      h('p', { class: 'bw-trivia__explain' }, q.explain),
      h(
        'p',
        {},
        h('a', { href: lawHref, target: '_blank', rel: 'noopener', class: 'bw-trivia__link' }, `Read about ${q.law} on Laws of UX`, h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'), ' ↗'),
      ),
      h('p', { class: 'bw-trivia__prize' }, `★ ${store.answeredCount}/${config.days} answered`),
      h('div', { class: 'bw-trivia__actions' }, proceed),
    );
    heading.focus();
    if (!reducedMotion()) {
      gsap.from(heading, { scale: 1.6, duration: 0.35, ease: 'back.out(3)' });
    }
  }
}

customElements.define('bw-trivia', BwTrivia);

declare global {
  interface HTMLElementTagNameMap {
    'bw-trivia': BwTrivia;
  }
  interface HTMLElementEventMap {
    'bw:answer': CustomEvent<AnswerDetail>;
  }
}
