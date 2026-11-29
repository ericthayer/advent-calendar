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

/**
 * The question on a storey's door. Any answer counts; the dialog then says
 * whether it was right and why.
 */
export class TriviaGate extends HTMLElement {
  #dialog!: HTMLDialogElement;

  connectedCallback(): void {
    this.innerHTML = `<dialog class="sheet gate" aria-labelledby="gate-title"><div class="sheet__body"></div></dialog>`;
    this.#dialog = this.querySelector('dialog')!;
    this.#dialog.addEventListener('click', (event) => {
      if (event.target === this.#dialog) this.#dialog.close();
    });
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
        .map((index) => {
          const notes = [answered && index === given ? 'Your answer' : '', answered && index === question.correct ? 'Right answer' : '']
            .filter(Boolean)
            .join(', ');
          return `<li>
            <button type="button" class="gate__option" data-choice="${index}"
              ${answered ? 'aria-disabled="true"' : ''}
              ${answered && index === given ? 'data-chosen' : ''}
              ${answered && index === question.correct ? 'data-correct' : ''}>
              <span>${escapeHtml(question.options[index]!)}</span>
              ${notes ? `<em class="gate__note">${notes}</em>` : ''}
            </button>
          </li>`;
        })
        .join('');

      const kicker = sealed
        ? `Day ${day} is sealed until ${unlockDateLabel(day)}. Answer to open it now.`
        : `The question on day ${day}’s door`;

      body.innerHTML = `
        <form method="dialog" class="sheet__close"><button aria-label="Close">Close</button></form>
        <p class="gate__kicker">${kicker}</p>
        <h2 class="gate__prompt" id="gate-title">${escapeHtml(question.prompt)}</h2>
        ${answered ? '' : `<p class="gate__hint">Pick any answer. It doesn’t have to be right.</p>`}
        <ol class="gate__options">${options}</ol>
        ${
          answered
            ? `<div class="gate__result" tabindex="-1">
                <p class="gate__verdict">${right ? 'Right.' : 'Not this time.'} <span>${escapeHtml(question.law)}</span></p>
                <p>${escapeHtml(question.explanation)}</p>
                <p><a href="${question.url}" target="_blank" rel="noopener">Read about ${escapeHtml(question.law)} on Laws of UX</a></p>
                <form method="dialog"><button class="button button--primary" value="continue">${sealed ? `Open day ${day}` : 'Back to the work'}</button></form>
              </div>`
            : ''
        }`;

      if (answered && fresh) {
        const result = body.querySelector<HTMLElement>('.gate__result')!;
        result.focus();
        answerFeedback(result, body.querySelector<HTMLElement>('[data-chosen]')!, right);
      }
    };

    body.onclick = (event) => {
      const option = (event.target as Element).closest<HTMLElement>('.gate__option');
      if (!option || option.getAttribute('aria-disabled') === 'true') return;
      if (store.answer(question.id, Number(option.dataset.choice))) render(true);
    };

    render(false);
    dialog.showModal();

    return new Promise((resolve) => {
      dialog.addEventListener('close', () => resolve(store.answerFor(question.id) !== undefined), { once: true });
    });
  }
}

customElements.define('trivia-gate', TriviaGate);
