import { gsap } from 'gsap';
import { config } from '../config.js';
import { h } from '../lib/dom.js';
import { reducedMotion } from '../lib/motion.js';
import { store } from '../lib/store.js';
import { certificatePreviewRequested, issueCertificate, previewRecord, type CertificateData } from '../lib/certificate/core.js';
import { createCertificatePanel } from '../lib/certificate/panel.js';
import type { CertificateTheme } from '../lib/certificate/render.js';
import { sfx } from '../lib/sound/sfx.js';

const CONFETTI = ['#F83800', '#F8B800', '#00A800', '#0058F8', '#F878F8', '#FCFCFC'];

/** NES paper: white card, black pixel frame, yellow seal. */
const CERT_THEME: CertificateTheme = {
  paper: '#fcfcfc',
  ink: '#000000',
  muted: '#503000',
  accent: '#f8b800',
  onAccent: '#000000',
  display: "'Press Start 2P', monospace",
  displayWeight: '400',
  body: "'Pixelify Sans', system-ui, sans-serif",
  mono: "'Press Start 2P', monospace",
  pixel: true,
  radius: 0,
};

/** Prize screen shown once every trivia question has an answer. */
export class BwReward extends HTMLElement {
  #dialog!: HTMLDialogElement;

  connectedCallback(): void {
    if (this.#dialog) return;
    this.#dialog = h('dialog', { class: 'bw-reward nes-box', 'aria-labelledby': 'bw-reward-title' });
    this.append(this.#dialog);
    // ?certificate previews the prize screen with a sample certificate.
    if (certificatePreviewRequested()) setTimeout(() => this.open(), 600);
  }

  open(): void {
    const sample = !store.complete;
    const record = sample ? previewRecord() : issueCertificate();
    const data: CertificateData = { ...record, site: config.title, siteUrl: config.siteUrl, correct: sample ? 21 : store.correctCount, preview: sample };
    const confetti = h('div', { class: 'bw-reward__confetti', 'aria-hidden': 'true' });
    const heading = h('h2', { id: 'bw-reward-title', class: 'bw-reward__title', tabindex: -1 }, 'You cleared the boardwalk!');

    this.#dialog.replaceChildren(
      confetti,
      h('p', { class: 'bw-reward__eyebrow' }, sample ? 'CERTIFICATE PREVIEW' : `${store.answeredCount}/${config.days} ANSWERED · ${store.correctCount} CORRECT`),
      heading,
      h('p', { class: 'bw-reward__offer' }, 'Your prize: ', h('strong', {}, config.reward.offer), '.'),
      h(
        'p',
        {},
        `${config.reward.product} audits websites against WCAG and helps businesses make sense of accessibility demand letters, so teams fix real issues instead of guessing.`,
      ),
      createCertificatePanel({ data, theme: CERT_THEME, buttonClass: 'nes-btn nes-btn--small', primaryClass: 'nes-btn--primary' }),
      h('div', { class: 'bw-reward__actions' }, h('button', { type: 'button', class: 'nes-btn', onclick: () => this.#dialog.close() }, 'Keep skating')),
    );
    this.#dialog.showModal();
    sfx('fanfare');
    heading.focus();
    if (!sample) store.setRewardShown();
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
