/**
 * An easter egg, all text. Type BABEL anywhere (or tap the title five
 * times) and the page loses its common tongue: every word on it scrambles
 * into the letters of other scripts and its colors invert, holds a moment,
 * then both settle back.
 */
import { reducedMotion } from './motion';
import { flipNegative } from './palette';

const CODE = 'babel';
const TAPS = 5;
/** Greek, Cyrillic, Armenian, Hebrew, Georgian and runes: letters from other tongues. */
const GLYPHS = [...'ΔΘΛΞΠΣΦΨΩβγζλξψωДЖЗИЛФЦШЩЭЮЯԱԲԳԴԶԷԹԺԽԾՁՃՇՊՋՌՎאבגדהוזחטלמנסעפצקრსტუფქღყშჩცძწჭხჯჰᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'];

const scramble = (text: string): string =>
  text.replace(/\p{L}/gu, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!);

/** Every visible run of text under `root`, with what it said. */
function textNodes(root: Element): Array<{ node: Text; text: string }> {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      /\p{L}/u.test(node.nodeValue ?? '') && !node.parentElement?.closest('script, style, svg, [hidden]')
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  const found: Array<{ node: Text; text: string }> = [];
  while (walker.nextNode()) found.push({ node: walker.currentNode as Text, text: walker.currentNode.nodeValue! });
  return found;
}

let running = false;

/** Scrambles the page's words, holds, and brings them back a letter at a time. */
export function confound(root: Element, announce: (message: string) => void): void {
  if (running) return;
  running = true;
  const runs = textNodes(root);
  const garbled = runs.map(({ text }) => scramble(text));
  announce('The builders no longer understand each other. Give it a moment.');

  const restore = () => {
    runs.forEach(({ node, text }) => (node.nodeValue = text));
    running = false;
  };
  if (reducedMotion()) {
    // No inversion here: a full-page luminance flip with no fade is too harsh.
    runs.forEach(({ node }, i) => (node.nodeValue = garbled[i]!));
    setTimeout(restore, 2600);
    return;
  }

  // Out over 0.7s, hold for 2.2s, back over 1.4s: each letter flips once on the way out and once on the way back.
  const [out, hold, back] = [700, 2200, 1400];
  void flipNegative(out, hold, back);
  const order = runs.map(({ text }) => [...text].map(() => Math.random()));
  const start = performance.now();
  const frame = (now: number) => {
    const t = now - start;
    const lost = t < out ? t / out : t < out + hold ? 1 : 1 - (t - out - hold) / back;
    runs.forEach(({ node, text }, i) => {
      const letters = [...text];
      const noise = [...garbled[i]!];
      node.nodeValue = letters.map((letter, j) => (order[i]![j]! < lost ? noise[j] : letter)).join('');
    });
    if (t < out + hold + back) requestAnimationFrame(frame);
    else restore();
  };
  requestAnimationFrame(frame);
}

/** Listens for the code, typed anywhere outside a form field, for taps on `title`, and for clicks on any [data-babel]. */
export function listenForBabel(root: Element, title: Element, announce: (message: string) => void): void {
  let typed = '';
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || (event.target as Element).closest?.('input, textarea, [contenteditable]')) return;
    typed = (typed + event.key.toLowerCase()).slice(-CODE.length);
    if (typed === CODE) confound(root, announce);
  });
  // The hint: "Babel" in the Why a tower? popover. The popover closes first so the whole page shows.
  document.addEventListener('click', (event) => {
    const word = (event.target as Element).closest<HTMLElement>('[data-babel]');
    if (!word) return;
    const popover = word.closest<HTMLElement>('[popover]');
    if (popover) {
      popover.hidePopover();
      // Keyboard focus goes back to the button that opened it.
      document.querySelector<HTMLElement>(`[popovertarget="${popover.id}"]:not([popovertargetaction="hide"])`)?.focus();
    }
    confound(root, announce);
  });
  let taps = 0;
  let timer = 0;
  title.addEventListener('click', () => {
    taps += 1;
    clearTimeout(timer);
    timer = window.setTimeout(() => (taps = 0), 1200);
    if (taps >= TAPS) {
      taps = 0;
      confound(root, announce);
    }
  });
}
