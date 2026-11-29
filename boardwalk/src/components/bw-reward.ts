import { gsap } from 'gsap';
import { config } from '../config.js';
import { h } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { store } from '../lib/store.js';

const CONFETTI = ['#F83800', '#F8B800', '#00A800', '#0058F8', '#F878F8', '#FCFCFC'];

/** Prize screen shown once every trivia question has an answer. */
export class BwReward extends HTMLElement {
  #dialog!: HTMLDialogElement;

  connectedCallback(): void {
    if (this.#dialog) return;
    this.#dialog = h('dialog', { class: 'bw-reward nes-box', 'aria-labelledby': 'bw-reward-title' });
    this.append(this.#dialog);
  }

  open(): void {
    const claim = new URL(config.reward.claimUrl);
    claim.searchParams.set('ref', 'boardwalk26');
    const confetti = h('div', { class: 'bw-reward__confetti', 'aria-hidden': 'true' });
    const heading = h('h2', { id: 'bw-reward-title', class: 'bw-reward__title', tabindex: -1 }, 'You cleared the boardwalk!');

    this.#dialog.replaceChildren(
      confetti,
      h('p', { class: 'bw-reward__eyebrow' }, `${store.answeredCount}/${config.days} ANSWERED · ${store.correctCount} CORRECT`),
      heading,
      h('p', { class: 'bw-reward__offer' }, 'Your prize: ', h('strong', {}, config.reward.offer), '.'),
      h(
        'p',
        {},
        `${config.reward.product} audits websites against WCAG and helps businesses make sense of accessibility demand letters, so teams fix real issues instead of guessing.`,
      ),
      h(
        'div',
        { class: 'bw-reward__actions' },
        h('a', { class: 'nes-btn nes-btn--primary', href: claim.href, target: '_blank', rel: 'noopener' }, `Claim your year of ${config.reward.product}`, h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'), ' ↗'),
        h('button', { type: 'button', class: 'nes-btn', onclick: () => this.#dialog.close() }, 'Keep skating'),
      ),
    );
    this.#dialog.showModal();
    heading.focus();
    store.setRewardShown();
    if (!reducedMotion()) this.#burst(confetti);
  }

  #burst(layer: HTMLElement): void {
    const bits = Array.from({ length: 48 }, (_, i) => {
      const bit = h('span', { class: 'bw-reward__bit' });
      bit.style.setProperty('--c', CONFETTI[i % CONFETTI.length] ?? '#FCFCFC');
      return bit;
    });
    layer.replaceChildren(...bits);
    gsap.fromTo(
      bits,
      { x: 0, y: 0, opacity: 1 },
      {
        x: () => gsap.utils.random(-260, 260, 4),
        y: () => gsap.utils.random(-220, 160, 4),
        rotation: () => gsap.utils.random(-180, 180, 90),
        opacity: 0,
        duration: () => gsap.utils.random(1, 1.8),
        ease: 'power2.out',
        stagger: 0.01,
      },
    );
  }
}

customElements.define('bw-reward', BwReward);

declare global {
  interface HTMLElementTagNameMap {
    'bw-reward': BwReward;
  }
}
