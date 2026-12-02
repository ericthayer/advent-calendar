import { isComplete, store } from '../app';
import { config } from '../data/config';
import { questions } from '../data/trivia';
import { nextUnlock, now } from '../lib/clock';
import { mountCertificate } from '../lib/certificate-mount';

function countdown(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const parts = [days && `${days} d`, hours && `${hours} h`, !days && `${minutes % 60} min`].filter(Boolean);
  return parts.join(' ');
}

/**
 * The visitor's progress: a button that always shows the count, and a
 * panel with the detail, the prize, and a way to start over.
 */
export class ClimbLedger extends HTMLElement {
  #dialog!: HTMLDialogElement;
  #confirming = false;
  /** ?certificate previews the finished state with a sample certificate. */
  #preview = new URLSearchParams(location.search).has('certificate');

  connectedCallback(): void {
    this.innerHTML = `
      <button type="button" class="ledger__toggle" aria-haspopup="dialog"></button>
      <dialog class="sheet ledger" aria-labelledby="ledger-title"><div class="sheet__body"></div></dialog>`;
    this.#dialog = this.querySelector('dialog')!;

    this.querySelector('.ledger__toggle')!.addEventListener('click', () => this.open());
    this.#dialog.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target === this.#dialog) return this.#dialog.close();
      const action = target.closest<HTMLElement>('[data-action]')?.dataset.action;
      if (action === 'ask-reset') this.#confirming = true;
      else if (action === 'cancel-reset') this.#confirming = false;
      else if (action === 'reset') {
        this.#confirming = false;
        store.reset();
        this.dispatchEvent(new CustomEvent('climb-reset', { bubbles: true }));
        this.#dialog.close();
        return;
      } else return;
      this.#render();
      this.#dialog.querySelector<HTMLElement>(this.#confirming ? '[data-action="cancel-reset"]' : '[data-action="ask-reset"]')?.focus();
    });
    this.#dialog.addEventListener('close', () => (this.#confirming = false));

    store.subscribe(() => this.#render());
    this.#render();
    if (this.#preview) requestAnimationFrame(() => this.open());
  }

  open(): void {
    this.#render();
    if (!this.#dialog.open) this.#dialog.showModal();
  }

  #render(): void {
    const answers = store.answers();
    const answered = store.answeredCount();
    const right = questions.filter((question) => answers[question.id] === question.correct).length;
    const sample = this.#preview && !isComplete();
    const complete = isComplete() || sample;

    const toggle = this.querySelector<HTMLElement>('.ledger__toggle')!;
    toggle.innerHTML = `<span class="ledger__count">${answered}</span> of ${config.days} answered`;
    toggle.toggleAttribute('data-complete', complete);

    const pips = questions
      .slice(0, config.days)
      .map((question) => {
        const given = answers[question.id];
        const state = given === undefined ? 'open' : given === question.correct ? 'right' : 'wrong';
        return `<span class="pip pip--${state}"></span>`;
      })
      .join('');

    const next = nextUnlock(now());
    const nextLine = next ? `Day ${next.day} opens by itself in ${countdown(next.at - now())}.` : 'Every door is open.';

    const prize = complete
      ? `<div class="ledger__prize" data-earned>
          <h3>You reached the top</h3>
          <p>All ${config.days} questions answered, ${sample ? 21 : right} of them right. You’ve earned ${config.prizeName}.
          Here is your certificate of completion.</p>
          <div class="ledger__cert"></div>
        </div>`
      : `<div class="ledger__prize">
          <h3>The prize at the top</h3>
          <p>Answer all ${config.days} questions, right or wrong, to earn ${config.prizeName}, an accessibility monitoring tool.
          ${config.days - answered} to go.</p>
          <a href="${config.prizeUrl}" target="_blank" rel="noopener">See what Univia does</a>
        </div>`;

    const reset = this.#confirming
      ? `<p>This erases your answers and reseals the doors you opened early.</p>
         <div class="ledger__row">
           <button type="button" class="button" data-action="cancel-reset">Keep my progress</button>
           <button type="button" class="button button--danger" data-action="reset">Erase my progress</button>
         </div>`
      : `<button type="button" class="button button--quiet" data-action="ask-reset" ${answered || next ? '' : ''}>Start over</button>`;

    this.#dialog.querySelector('.sheet__body')!.innerHTML = `
      <form method="dialog" class="sheet__close"><button aria-label="Close">Close</button></form>
      <h2 id="ledger-title" class="ledger__title">Your climb</h2>
      <p class="ledger__summary"><strong>${answered} of ${config.days}</strong> questions answered${answered ? `, ${right} right` : ''}.</p>
      <div class="pips" aria-hidden="true">${pips}</div>
      <p class="ledger__next">${nextLine}</p>
      ${prize}
      <div class="ledger__reset">${reset}</div>
      <p class="ledger__fine">Your progress is kept in this browser only. Nothing is sent anywhere.</p>`;

    const slot = this.#dialog.querySelector<HTMLElement>('.ledger__cert');
    if (slot) mountCertificate(slot, { correct: sample ? 21 : right, preview: sample });
  }
}

customElements.define('climb-ledger', ClimbLedger);
