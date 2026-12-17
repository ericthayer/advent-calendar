// <credits-dialog>: a modal about the site (credits, stack, tips, contact) drawn from data.
// Framework-free and light DOM, so each app styles the .credits* classes in its own CSS.
//
//   <credits-dialog button-class="button" primary-class="button--primary"></credits-dialog>
//   Optional attributes: dialog-class (the app's own modal class), close-class,
//   close-label (default "Close"), close-icon ("#sprite-id").
//   <button type="button" data-credits-open>Credits</button>
//   el.content = creditsFor('tower');
//
// Any [data-credits-open] element opens it. Esc, the close button and a click on the
// backdrop close it; focus goes back to the opener. `?credits` opens it on load.
import type { CreditLink, CreditSection, CreditsContent } from './content.js';

let uid = 0;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Text with `backticks` as <code>, built from text nodes only. */
function rich(target: HTMLElement, text: string): HTMLElement {
  text.split('`').forEach((part, index) => {
    if (!part) return;
    target.append(index % 2 ? el('code', 'credits__code', part) : document.createTextNode(part));
  });
  return target;
}

function external(href: string): boolean {
  return /^https?:/.test(href);
}

function link(item: CreditLink, className: string): HTMLAnchorElement {
  const a = el('a', className);
  a.href = item.href;
  if (external(item.href)) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  a.append(el('span', 'credits__link-label', item.label));
  if (item.detail) a.append(el('span', 'credits__link-detail', item.detail));
  return a;
}

function section(data: CreditSection, idBase: string): HTMLElement {
  const root = el('section', `credits__section credits__section--${data.id}`);
  const heading = el('h3', 'credits__heading', data.heading);
  heading.id = `${idBase}-${data.id}`;
  root.setAttribute('aria-labelledby', heading.id);
  root.append(heading);
  if (data.kind === 'pairs') {
    const list = el('dl', 'credits__pairs');
    for (const pair of data.items) {
      const row = el('div', 'credits__pair');
      const detail = el('dd', 'credits__detail');
      if (pair.href) detail.append(link({ label: pair.detail, href: pair.href }, 'credits__inline'));
      else rich(detail, pair.detail);
      row.append(el('dt', 'credits__term', pair.term), detail);
      list.append(row);
    }
    root.append(list);
  } else if (data.kind === 'notes') {
    const list = el('ul', 'credits__notes');
    for (const note of data.items) list.append(rich(el('li', 'credits__note'), note));
    root.append(list);
  } else {
    const list = el('ul', 'credits__links');
    for (const item of data.items) {
      const li = el('li', 'credits__links-item');
      li.append(link(item, 'credits__link'));
      list.append(li);
    }
    root.append(list);
  }
  return root;
}

export class CreditsDialog extends HTMLElement {
  #content: CreditsContent | null = null;
  #dialog: HTMLDialogElement | null = null;
  #opener: HTMLElement | null = null;
  #id = `credits-${++uid}`;

  get content(): CreditsContent | null {
    return this.#content;
  }

  set content(value: CreditsContent | null) {
    this.#content = value;
    this.#render();
  }

  get isOpen(): boolean {
    return Boolean(this.#dialog?.open);
  }

  connectedCallback(): void {
    document.addEventListener('click', this.#onDocumentClick);
    this.#render();
    if (new URLSearchParams(location.search).has('credits')) requestAnimationFrame(() => this.open());
  }

  disconnectedCallback(): void {
    document.removeEventListener('click', this.#onDocumentClick);
  }

  open(opener?: HTMLElement | null): void {
    const dialog = this.#dialog;
    if (!dialog || dialog.open) return;
    this.#opener = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    this.#syncOpeners(true);
    dialog.showModal();
    dialog.querySelector<HTMLElement>('.credits__scroll')?.scrollTo(0, 0);
    this.dispatchEvent(new CustomEvent('credits-open', { bubbles: true }));
  }

  close(): void {
    this.#dialog?.close();
  }

  #onDocumentClick = (event: MouseEvent): void => {
    const opener = (event.target as Element | null)?.closest?.<HTMLElement>('[data-credits-open]');
    if (!opener) return;
    event.preventDefault();
    this.open(opener);
  };

  #syncOpeners(open: boolean): void {
    for (const opener of document.querySelectorAll<HTMLElement>('[data-credits-open]')) {
      opener.setAttribute('aria-haspopup', 'dialog');
      opener.toggleAttribute('data-credits-active', open);
    }
  }

  #render(): void {
    if (!this.isConnected || !this.#content) return;
    const data = this.#content;
    const buttonClass = this.getAttribute('button-class') ?? '';
    const primaryClass = `${buttonClass} ${this.getAttribute('primary-class') ?? ''}`.trim();
    const titleId = `${this.#id}-title`;
    const ledeId = `${this.#id}-lede`;

    const dialog = el('dialog', `credits ${this.getAttribute('dialog-class') ?? ''}`.trim());
    dialog.setAttribute('aria-labelledby', titleId);
    dialog.setAttribute('aria-describedby', ledeId);

    const card = el('div', 'credits__card');
    const head = el('header', 'credits__head');
    const titles = el('div', 'credits__titles');
    const title = el('h2', 'credits__title', data.title);
    title.id = titleId;
    titles.append(el('p', 'credits__eyebrow', data.eyebrow), title);
    const close = el('button', `credits__close ${this.getAttribute('close-class') ?? ''}`.trim());
    close.type = 'button';
    close.setAttribute('aria-label', `Close ${data.title.toLowerCase()}`);
    const icon = this.getAttribute('close-icon');
    if (icon) {
      // An SVG sprite id from the page, e.g. close-icon="#i-close".
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'credits__close-icon');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', icon);
      svg.append(use);
      close.append(svg);
    } else {
      close.append(el('span', 'credits__close-text', this.getAttribute('close-label') ?? 'Close'));
    }
    close.addEventListener('click', () => dialog.close());
    head.append(titles, close);

    const scroll = el('div', 'credits__scroll');
    const lede = el('p', 'credits__lede', data.lede);
    lede.id = ledeId;

    const contact = el('section', 'credits__contact');
    const contactHeading = el('h3', 'credits__contact-title', data.contact.heading);
    contactHeading.id = `${this.#id}-contact`;
    contact.setAttribute('aria-labelledby', contactHeading.id);
    const primary = link(data.contact.primary, `credits__cta ${primaryClass}`.trim());
    const more = el('ul', 'credits__contact-links');
    for (const item of data.contact.more) {
      const li = el('li', '');
      li.append(link(item, `credits__contact-link ${buttonClass}`.trim()));
      more.append(li);
    }
    contact.append(contactHeading, el('p', 'credits__contact-body', data.contact.body), primary, more);

    const sections = el('div', 'credits__sections');
    for (const part of data.sections) sections.append(section(part, this.#id));

    scroll.append(lede, contact, sections, el('p', 'credits__footer', data.footer));
    card.append(head, scroll);
    dialog.append(card);

    // A click that lands on the dialog itself is a click on the backdrop.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      this.#syncOpeners(false);
      const opener = this.#opener;
      this.#opener = null;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
      this.dispatchEvent(new CustomEvent('credits-close', { bubbles: true }));
    });

    const wasOpen = this.#dialog?.open;
    this.#dialog?.remove();
    this.#dialog = dialog;
    this.append(dialog);
    if (wasOpen) dialog.showModal();
  }
}

/** Registers <credits-dialog> once, however many modules ask. */
export function defineCreditsDialog(tag = 'credits-dialog'): void {
  if (!customElements.get(tag)) customElements.define(tag, CreditsDialog);
}

declare global {
  interface HTMLElementTagNameMap {
    'credits-dialog': CreditsDialog;
  }
}
