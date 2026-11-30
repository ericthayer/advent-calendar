/**
 * Things that pass the tower in the distance: a flock of birds, two hot air
 * balloons and a rocket. Each waits beside one storey and crosses the sky
 * when that storey scrolls into view, going either way. Drawn in the same
 * ink-on-lit-paper line as the clouds; nothing here runs with reduced motion.
 */
import { gsap, reducedMotion } from './motion';

const INK = '#000';
const LIT = '#f1f1ea';

type Kind = 'birds' | 'balloon' | 'rocket';
/** `head`: how far across (0 to 1) it already is when it appears, so the slow ones are seen at once. */
type Passerby = { kind: Kind; style: string; seconds: number; head?: number; leftward?: boolean };

/** Which storey each one waits beside, where, and how long its whole crossing takes. */
const PASSERSBY: Record<number, Passerby[]> = {
  4: [{ kind: 'birds', style: 'top:-60%;--w:clamp(150px,18vw,230px)', seconds: 20 }],
  // Balloons barely move: distant ones small and faint, nearby ones larger and slower still.
  6: [{ kind: 'balloon', style: 'top:-40%;--w:clamp(52px,6.5vw,84px)', seconds: 150, head: 0.12 }],
  9: [
    { kind: 'balloon', style: 'top:-90%;--w:clamp(34px,4vw,50px)', seconds: 90, head: 0.05 },
    { kind: 'balloon', style: 'top:-10%;--w:clamp(22px,2.6vw,32px);opacity:.75', seconds: 120, head: 0.3 },
  ],
  13: [{ kind: 'balloon', style: 'top:-70%;--w:clamp(60px,7.5vw,96px)', seconds: 170, head: 0.2, leftward: true }],
  15: [{ kind: 'birds', style: 'top:-40%;--w:clamp(110px,13vw,170px);opacity:.8', seconds: 24, leftward: true }],
  21: [{ kind: 'rocket', style: 'top:10%;--w:clamp(40px,5vw,64px)', seconds: 6 }],
};

/** A gull as two curved strokes; the wing beat is a CSS animation on the inner path. */
const bird = (x: number, y: number, delay: number) =>
  `<g transform="translate(${x} ${y})"><path class="passerby__wing" style="animation-delay:-${delay}s" d="M0 4Q4 -1 8 4Q12 -1 16 4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const FLOCK: Array<[number, number]> = [
  [0, 30], [22, 20], [40, 34], [58, 8], [70, 26], [92, 16], [108, 36], [124, 4],
];

const ART: Record<Kind, string> = {
  birds: `<svg viewBox="0 0 142 44">${FLOCK.map(([x, y], i) => bird(x, y, (i * 0.37) % 0.9)).join('')}</svg>`,
  balloon:
    `<svg viewBox="0 0 60 86"><g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">` +
    // Envelope, gores and a band of hatching round its waist.
    `<path d="M30 3C13 3 3 15 3 29c0 15 15 25 20 37h14c5-12 20-22 20-37C57 15 47 3 30 3z" fill="${LIT}" stroke-width="1.5"/>` +
    `<path d="M30 3c-8 6-11 18-11 29s3 23 6 34M30 3c8 6 11 18 11 29s-3 23-6 34M30 3v63M11 13c-2 6-2 13 0 19M49 13c2 6 2 13 0 19" stroke-width="1"/>` +
    `<path d="M5 36h50M9 44h42" stroke-width="1"/>` +
    // Ropes and basket.
    `<path d="M23 66l2 10M37 66l-2 10" stroke-width="1"/>` +
    `<path d="M24 76h12l-1.5 8h-9z" fill="${LIT}" stroke-width="1.3"/><path d="M27 76v8M30 76v8M33 76v8" stroke-width=".8"/>` +
    `</g></svg>`,
  rocket:
    // Drawn nose-up, tipped 45 degrees to the upper right, with a short trail of exhaust.
    `<svg viewBox="0 0 80 80"><g transform="rotate(45 40 40)" fill="${LIT}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M40 4c9 9 12 22 12 36v14H28V40c0-14 3-27 12-36z"/>` +
    `<path d="M28 42l-9 10v8l9-4zM52 42l9 10v8l-9-4z"/>` +
    `<circle cx="40" cy="28" r="5"/><path d="M33 16h14" fill="none" stroke-width="1"/>` +
    `<path d="M33 54l2 6h10l2-6" />` +
    `<path class="passerby__flame" d="M36 61c0 6 2 10 4 14 2-4 4-8 4-14" fill="none" stroke-width="1.2"/>` +
    `<path d="M40 64v6" fill="none" stroke-width="1"/>` +
    `</g></svg>`,
};

/** The markup for whatever waits beside storey `day`, or nothing. */
export function passersbyHtml(day: number): string {
  return (PASSERSBY[day] ?? [])
    .map(
      ({ kind, style, seconds, head = 0, leftward = false }) =>
        `<span class="passerby passerby--${kind}${leftward ? ' passerby--leftward' : ''}" style="${style}" data-seconds="${seconds}" data-head="${head}" aria-hidden="true">${ART[kind]}</span>`,
    )
    .join('');
}

/** How far a crossing goes, in px from where the element sits: from just off the left edge to just off the right. */
function span(el: HTMLElement): [number, number] {
  const box = el.getBoundingClientRect();
  const left = box.left - (gsap.getProperty(el, 'x') as number);
  return [-left - box.width - 20, window.innerWidth - left + 20];
}

/** Sends each passerby across when its storey comes into view, at most once every so often. */
export function animatePassersby(tower: HTMLElement): void {
  if (reducedMotion()) return;
  const REST = 12_000;
  tower.querySelectorAll<HTMLElement>('.passerby').forEach((el) => {
    const seconds = Number(el.dataset.seconds);
    let busy = false;
    let last = -Infinity;
    const cross = () => {
      if (busy || performance.now() - last < REST) return;
      busy = true;
      const [from, to] = span(el);
      const done = () => ((busy = false), (last = performance.now()), gsap.set(el, { autoAlpha: 0 }));
      gsap.set(el, { autoAlpha: 1 });
      if (el.classList.contains('passerby--rocket')) {
        // Low on the left, then up and away off the top right, speeding as it goes.
        gsap.fromTo(el, { x: from, y: 0 }, { x: to, y: -window.innerHeight, duration: seconds, ease: 'power2.in', onComplete: done });
        return;
      }
      // Birds and balloons cross left to right, or right to left when marked leftward; balloons from part way across.
      const [start, end] = el.classList.contains('passerby--leftward') ? [to, from] : [from, to];
      const head = Number(el.dataset.head) || 0;
      gsap.fromTo(el, { x: start + (end - start) * head }, { x: end, duration: seconds * (1 - head), ease: 'none', onComplete: done });
    };
    gsap.set(el, { autoAlpha: 0 });
    gsap.timeline({
      scrollTrigger: { trigger: el.parentElement!, start: 'top 85%', end: 'bottom 15%', onEnter: cross, onEnterBack: cross },
    });
  });
}
