import { escapeHtml, store, unlockDateLabel } from '../app';
import { questionById } from '../data/trivia';
import { workFor } from '../data/works';
import { now } from '../lib/clock';
import { answerFeedback } from '../lib/motion';

/** Display order for a question's options: fixed per question, different between questions. */
function displayOrder(id: string): number[] {
  let seed = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
}

const KEYS = 'ABCD';

/**
 * The question on a storey's door. Any answer counts. Once one is given, only
 * the pick and the right answer stay, with one line on why.
 */
export class TriviaGate extends HTMLElement {
  #dialog!: HTMLDialogElement;

  connectedCallback(): void {
    this.innerHTML = `<dialog class="sheet gate" aria-labelledby="gate-title"><div class="sheet__body"></div></dialog>`;
    this.#dialog = this.querySelector('dialog')!;
    this.#dialog.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target === this.#dialog) return this.#dialog.close();
      // The ? button shows the help; a click anywhere else puts it away.
      if (target.closest('.gate__help')) this.#setHelp(!this.#helpOpen());
      else if (!target.closest('.gate__why')) this.#setHelp(false);
    });
    // Escape puts the help away first, and closes the dialog second.
    this.#dialog.addEventListener('cancel', (event) => {
      if (!this.#helpOpen()) return;
      event.preventDefault();
      this.#setHelp(false);
      this.#help()?.focus();
    });
  }

  #help(): HTMLElement | null {
    return this.#dialog.querySelector<HTMLElement>('.gate__help');
  }

  #helpOpen(): boolean {
    return this.#help()?.getAttribute('aria-expanded') === 'true';
  }

  #setHelp(open: boolean): void {
    this.#help()?.setAttribute('aria-expanded', String(open));
    this.#dialog.querySelector<HTMLElement>('.gate__why')?.toggleAttribute('hidden', !open);
  }

  /** Asks storey `day`'s question. Resolves true if it is answered when the dialog closes. */
  ask(day: number): Promise<boolean> {
    const work = workFor(day);
    const question = questionById(work.questionId);
    const sealed = !store.isOpen(day, now());
    const dialog = this.#dialog;
    const body = dialog.querySelector<HTMLElement>('.sheet__body')!;

    const render = (fresh: boolean) => {
      const given = store.answerFor(question.id);
      const answered = given !== undefined;
      const right = given === question.correct;

      const options = displayOrder(question.id)
        .map((index, place) => {
          const chosen = answered && index === given;
          const correct = answered && index === question.correct;
          const note = correct ? (chosen ? 'Your answer · Correct' : 'Correct answer') : chosen ? 'Your answer' : '';
          // Once answered, only the pick and the right answer stay.
          return `<li ${answered && !note ? (fresh ? 'data-leaving' : 'hidden') : ''}>
            <button type="button" class="gate__option" data-choice="${index}"
              ${answered ? 'aria-disabled="true"' : ''} ${chosen ? 'data-chosen' : ''} ${correct ? 'data-correct' : ''}>
              <span class="gate__key" aria-hidden="true">${correct ? '✓' : chosen ? '✕' : KEYS[place]}</span>
              <span class="gate__text">${escapeHtml(question.options[index]!)}${note ? ` <em class="gate__note">${note}</em>` : ''}</span>
            </button>
          </li>`;
        })
        .join('');

      const why = sealed
        ? `This door opens on its own on ${unlockDateLabel(day)}. Answer to open it now. Any answer counts: it doesn’t have to be right.`
        : `Any answer counts: it doesn’t have to be right.`;

      body.innerHTML = `
        <div class="gate__tools">
          ${answered ? '' : `<button type="button" class="gate__help" aria-expanded="false" aria-controls="gate-why" aria-label="About this question"><span aria-hidden="true">?</span></button>`}
          <form method="dialog" class="sheet__close"><button aria-label="Close">Close</button></form>
          ${answered ? '' : `<p class="gate__why" id="gate-why" hidden>${why}</p>`}
        </div>
        <p class="gate__kicker">Day ${day}${sealed ? ` · Opens ${unlockDateLabel(day)}` : ''}</p>
        <h2 class="gate__prompt" id="gate-title">${escapeHtml(question.prompt)}</h2>
        <ol class="gate__options">${options}</ol>
        ${
          answered
            ? `<div class="gate__result" tabindex="-1">
                <p class="gate__verdict">${right ? 'Right.' : 'Not this time.'}
                  <a href="${question.url}" target="_blank" rel="noopener">${escapeHtml(question.law)}<span aria-hidden="true"> ↗</span><span class="visually-hidden"> on Laws of UX, opens in a new tab</span></a></p>
                <p class="gate__because">${escapeHtml(question.explanation)}</p>
                <form method="dialog"><button class="button button--primary" value="continue">${sealed ? `Open day ${day}` : 'Back to the work'}</button></form>
              </div>`
            : ''
        }`;

      if (answered && fresh) {
        const result = body.querySelector<HTMLElement>('.gate__result')!;
        result.focus();
        answerFeedback(result, body.querySelector<HTMLElement>('[data-chosen]')!, right, [...body.querySelectorAll<HTMLElement>('[data-leaving]')]);
      }
    };

    body.onclick = (event) => {
      const option = (event.target as Element).closest<HTMLElement>('.gate__option');
      if (!option || option.getAttribute('aria-disabled') === 'true') return;
      if (store.answer(question.id, Number(option.dataset.choice))) render(true);
    };

    render(false);
    dialog.showModal();
    // Start on the answers, not on the ? button.
    body.querySelector<HTMLElement>('.gate__option:not([aria-disabled])')?.focus();

    return new Promise((resolve) => {
      dialog.addEventListener('close', () => resolve(store.answerFor(question.id) !== undefined), { once: true });
    });
  }
}

customElements.define('trivia-gate', TriviaGate);
