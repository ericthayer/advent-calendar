/**
 * Things that pass the tower in the distance: a flock of birds, four hot air
 * balloons and a flying saucer. Each waits beside one storey and crosses the sky
 * when that storey scrolls into view, going either way. Drawn in the same
 * ink-on-lit-paper line as the clouds; nothing here runs with reduced motion.
 */
import { gsap, reducedMotion } from './motion';

const INK = '#000';
const LIT = '#f1f1ea';

type Kind = 'birds' | 'balloon' | 'saucer';
/** `head`: how far across (0 to 1) it already is when it appears, so the slow ones are seen at once. */
type Passerby = { kind: Kind; style: string; seconds: number; head?: number; leftward?: boolean };

/** Which storey each one waits beside, where, and how long its whole crossing takes. */
const PASSERSBY: Record<number, Passerby[]> = {
  4: [{ kind: 'birds', style: 'top:-60%;--w:clamp(150px,18vw,230px)', seconds: 20 }],
  // Balloons barely move: distant ones small and faint, nearby ones larger and slower still.
  6: [{ kind: 'balloon', style: 'top:-40%;--w:clamp(52px,6.5vw,84px)', seconds: 150, head: 0.12 }],
  9: [
    { kind: 'balloon', style: 'top:-90%;--w:clamp(34px,4vw,50px)', seconds: 90, head: 0.05, leftward: true },
    { kind: 'balloon', style: 'top:-10%;--w:clamp(22px,2.6vw,32px);opacity:.75', seconds: 120, head: 0.3 },
  ],
  13: [{ kind: 'balloon', style: 'top:-70%;--w:clamp(60px,7.5vw,96px)', seconds: 170, head: 0.2, leftward: true }],
  15: [{ kind: 'birds', style: 'top:-40%;--w:clamp(110px,13vw,170px);opacity:.8', seconds: 24, leftward: true }],
  21: [{ kind: 'saucer', style: 'top:10%;--w:clamp(64px,8vw,104px)', seconds: 13 }],
};

/**
 * A gull as two curved strokes. The wings beat by changing the stroke's shape (SMIL, so Safari
 * plays it too): up, down, up, then a glide with wings level, the way gulls fly.
 */
const WINGS = {
  up: 'M0 4Q4 -1.5 8 4Q12 -1.5 16 4',
  down: 'M0 7Q4 6.5 8 4Q12 6.5 16 7',
  glide: 'M0 4.6Q4 2.6 8 4Q12 2.6 16 4.6',
};
const BEAT = [WINGS.up, WINGS.down, WINGS.up, WINGS.glide, WINGS.glide, WINGS.up].join(';');
const bird = (x: number, y: number, delay: string) =>
  `<g transform="translate(${x} ${y})"><path d="${WINGS.glide}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">` +
  `<animate attributeName="d" dur="2.4s" begin="-${delay}s" repeatCount="indefinite" values="${BEAT}" keyTimes="0;.16;.32;.46;.86;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;0 0 1 1;.4 0 .6 1"/>` +
  `<animateTransform attributeName="transform" type="translate" dur="2.4s" begin="-${delay}s" repeatCount="indefinite" values="0 0;0 -1.2;0 0.6;0 0" keyTimes="0;.3;.6;1"/>` +
  `</path></g>`;

const FLOCK: Array<[number, number]> = [
  [0, 30], [22, 20], [40, 34], [58, 8], [70, 26], [92, 16], [108, 36], [124, 4],
];

const ART: Record<Kind, string> = {
  birds: `<svg viewBox="0 0 142 44">${FLOCK.map(([x, y], i) => bird(x, y, ((i * 0.53) % 2.4).toFixed(2))).join('')}</svg>`,
  balloon:
    `<svg viewBox="0 0 60 86"><g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">` +
    // Envelope, gores and a band of hatching round its waist. The light comes from the left, as on
    // the tower, so the right-hand gores and the basket's right side take the tower's line shading.
    `<path d="M30 3C13 3 3 15 3 29c0 15 15 25 20 37h14c5-12 20-22 20-37C57 15 47 3 30 3z" fill="${LIT}" stroke-width="1.5"/>` +
    `<path d="M30 3c8 6 11 18 11 29s-3 23-6 34h2c5-12 20-22 20-37C57 15 47 3 30 3z" fill="url(#tw-hatch)" stroke="none"/>` +
    `<path d="M30 3c-8 6-11 18-11 29s3 23 6 34M30 3c8 6 11 18 11 29s-3 23-6 34M30 3v63M11 13c-2 6-2 13 0 19M49 13c2 6 2 13 0 19" stroke-width="1"/>` +
    `<path d="M5 36h50M9 44h42" stroke-width="1"/>` +
    // Ropes, two passengers peering over the rim, and the basket in front of them.
    `<path d="M23 66l2 10M37 66l-2 10" stroke-width="1"/>` +
    // Profiles facing each other: forehead, nose, chin and neck, then shoulders below the rim.
    `<g fill="${INK}" stroke="none"><path d="M25 77C25 75 26 74.3 27.4 74.1L27.5 73.3C26.8 73.1 26.4 72.4 26.4 71.6C26.4 70.3 27.2 69.6 28.1 69.6C29.1 69.6 29.7 70.4 29.6 71.3L30.1 72L29.6 72.2C29.6 72.9 29.2 73.3 28.6 73.3L28.7 74.1C29.6 74.3 30.2 75 30.2 77Z"/><path d="M 35.2 77.6 C 35.2 75.6 34.2 74.9 32.8 74.7 L 32.7 73.9 C 33.4 73.7 33.8 73 33.8 72.2 C 33.8 70.9 33 70.2 32.1 70.2 C 31.1 70.2 30.5 71 30.6 71.9 L 30.1 72.6 L 30.6 72.8 C 30.6 73.5 31 73.9 31.6 73.9 L 31.5 74.7 C 30.6 74.9 30 75.6 30 77.6Z"/></g>` +
    `<path d="M24 76h12l-1.5 8h-9z" fill="${LIT}" stroke-width="1.3"/><path d="M33 76h3l-1.5 8H33z" fill="url(#tw-hatch-dense)" stroke="none"/><path d="M27 76v8M30 76v8M33 76v8" stroke-width=".8"/>` +
    `</g></svg>`,
  saucer:
    // A retro flying saucer, nose tipped up into its climb: glass dome over a banded disc with
    // portholes, a short antenna, and a few speed lines trailing behind.
    `<svg viewBox="0 0 96 52"><g transform="rotate(-14 48 30)" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M10 40h-8M14 45H6M12 35H5" fill="none" stroke-width="1"/>` +
    `<path d="M48 6v-4" fill="none" stroke-width="1.2"/><circle cx="48" cy="2" r="1.6" fill="${INK}" stroke="none"/>` +
    `<path d="M32 26c0-11 7-19 16-19s16 8 16 19z" fill="${LIT}" stroke-width="1.5"/>` +
    `<path d="M40 14c2-3 5-4 8-4" fill="none" stroke-width="1"/>` +
    `<path d="M14 32c0-4 15-7 34-7s34 3 34 7-15 7-34 7-34-3-34-7z" fill="${LIT}" stroke-width="1.5"/>` +
    `<path d="M16 32h64" fill="none" stroke-width=".9"/>` +
    `<g class="passerby__lights" fill="${INK}" stroke="none"><circle cx="26" cy="35.5" r="1.6"/><circle cx="37" cy="36.8" r="1.6"/><circle cx="48" cy="37.2" r="1.6"/><circle cx="59" cy="36.8" r="1.6"/><circle cx="70" cy="35.5" r="1.6"/></g>` +
    `<path d="M38 39l-4 7M58 39l4 7M32 46h4M60 46h4" fill="none" stroke-width="1.1"/>` +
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
      if (el.classList.contains('passerby--saucer')) {
        // A swooping curve: it drifts in low from the left, dips a little, then banks and climbs
        // away off the top right. x and y run on different eases, which is what bends the path.
        const rise = window.innerHeight;
        gsap
          .timeline({ onComplete: done })
          .fromTo(el, { x: from }, { x: to, duration: seconds, ease: 'sine.inOut' }, 0)
          .fromTo(el, { y: 0 }, { y: rise * 0.08, duration: seconds * 0.35, ease: 'sine.inOut' }, 0)
          .to(el, { y: -rise, duration: seconds * 0.65, ease: 'power2.in' }, seconds * 0.35)
          .fromTo(el, { rotation: 8 }, { rotation: -10, duration: seconds, ease: 'sine.inOut' }, 0);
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
