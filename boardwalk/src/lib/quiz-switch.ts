import { h } from './dom.js';
import { quizPref } from './quiz-pref.js';
import { sfx } from './sound/sfx.js';

/**
 * The Laws of UX quiz switch. The HUD and the showcase each place one; both
 * follow the same saved choice. The ON/OFF word and the pressed look carry the
 * state, not colour alone. Pass `signal` to stop following the choice when the
 * switch is thrown away.
 */
export function quizSwitch(className = '', signal?: AbortSignal): HTMLButtonElement {
  const state = h('span', { class: 'bw-quiz__state', 'aria-hidden': 'true' });
  const button = h(
    'button',
    {
      type: 'button',
      class: `nes-btn nes-btn--small bw-quiz ${className}`.trim(),
      role: 'switch',
      title: 'Off: locked booths open early without a question',
      onclick: () => {
        quizPref.set(!quizPref.on);
        sfx('toggle');
      },
    },
    'Quiz ',
    state,
  );
  const paint = (on: boolean): void => {
    button.setAttribute('aria-checked', String(on));
    state.textContent = on ? 'ON' : 'OFF';
  };
  paint(quizPref.on);
  const stop = quizPref.subscribe(paint);
  signal?.addEventListener('abort', stop, { once: true });
  return button;
}
