/**
 * An easter egg. Once day 11 is open, Icarus takes off from the eleventh
 * storey and climbs to the summit, where he circles, just short of the top.
 * On day 24 the sun comes out, the wax on his wings melts, the feathers come
 * loose and he falls.
 *
 * The stylesheet owns his resting states (hidden, aloft, gone once the sun is
 * up); this file draws him and animates between them.
 */
import { gsap, reducedMotion } from './motion';

/** The storey he takes off from. */
export const ICARUS_DAY = 11;
const SEEN = 'advent-tower:icarus-seen';
const INK = '#000';
const LIT = '#f1f1ea';

const n = (value: number) => value.toFixed(1);

/** One wing, drawn as if on his left: a fan of feathers from the shoulder, and the wax that holds them. */
function wing(): string {
  const [sx, sy] = [44, 30];
  const feathers = [
    [148, 24],
    [163, 32],
    [178, 39],
    [193, 42],
    [208, 38],
    [223, 30],
  ].map(([deg, length]) => {
    const angle = (deg! * Math.PI) / 180;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    const [tx, ty] = [sx + dx * length!, sy + dy * length!];
    const [mx, my] = [sx + dx * length! * 0.55, sy + dy * length! * 0.55];
    const w = 3.6;
    const shape = `M${n(sx)} ${n(sy)}Q${n(mx - dy * w)} ${n(my + dx * w)} ${n(tx)} ${n(ty)}Q${n(mx + dy * w)} ${n(my - dx * w)} ${n(sx)} ${n(sy)}z`;
    return `<g class="icarus__feather"><path d="${shape}" fill="${LIT}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M${n(sx)} ${n(sy)}L${n(tx)} ${n(ty)}" stroke="${INK}" stroke-width=".6"/></g>`;
  });
  const wax = `<ellipse class="icarus__wax" cx="${sx - 5}" cy="${sy - 4}" rx="6" ry="4.2" fill="${LIT}" stroke="${INK}" stroke-width="1"/>`;
  return `<g class="icarus__wing">${feathers.reverse().join('')}${wax}</g>`;
}

/** The figure: a small engraved flyer with a wing either side, the right one a mirror of the left. */
export function icarusHtml(): string {
  const body =
    `<path d="M48 46L45 62M52 46L55 61" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M45.5 28Q50 25.5 54.5 28L56 46H44z" fill="${LIT}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M45 38H55" stroke="${INK}" stroke-width=".8"/>` +
    `<circle cx="50" cy="21.5" r="4.6" fill="${LIT}" stroke="${INK}" stroke-width="1.1"/>` +
    `<path d="M45.6 20.4Q50 14.8 54.4 20.4" fill="${INK}"/>`;
  const drips = [0, 1, 2].map((i) => `<circle class="icarus__drip" cx="${38 + i * 3}" cy="${28 + i}" r="1.4" fill="#ffd84a" stroke="${INK}" stroke-width=".5"/>`).join('');
  return (
    `<div class="icarus" aria-hidden="true"><div class="icarus__hover">` +
    `<svg class="icarus__art" viewBox="0 0 100 70" overflow="visible">` +
    `${wing()}<g transform="matrix(-1 0 0 1 100 0)">${wing()}</g>${drips}${body}` +
    `</svg></div></div>`
  );
}

function seen(): boolean {
  try {
    return localStorage.getItem(SEEN) === '1';
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    localStorage.setItem(SEEN, '1');
  } catch {
    // Without storage he simply takes off again next visit.
  }
}

/**
 * Sends him up from the take-off storey to the summit, once per visitor, the
 * first time that storey is in view while he is aloft. `forced` (?icarus)
 * replays it on every load.
 */
export function watchForTakeOff(tower: HTMLElement, forced: boolean): void {
  if (!forced && seen()) return;
  const storey = tower.querySelector<HTMLElement>(`.door[data-day="${ICARUS_DAY}"]`)?.closest<HTMLElement>('.storey');
  const icarus = tower.querySelector<HTMLElement>('.icarus');
  if (!storey || !icarus) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || !tower.hasAttribute('data-icarus') || tower.hasAttribute('data-sunlit')) return;
      observer.disconnect();
      markSeen();
      if (!reducedMotion()) takeOff(storey, icarus);
    },
    { threshold: 0.6 },
  );
  observer.observe(storey);
}

function takeOff(storey: HTMLElement, icarus: HTMLElement): void {
  const from = storey.getBoundingClientRect();
  const to = icarus.getBoundingClientRect();
  // From beside the storey's outer edge, up to where he hovers.
  const x = from.right - from.width * 0.08 - (to.left + to.width / 2);
  const y = from.top + from.height * 0.3 - (to.top + to.height / 2);
  const flight = Math.min(9, Math.max(4, Math.abs(y) / 700));
  gsap
    .timeline({ delay: 0.8 })
    .fromTo(icarus, { x, y, rotation: 8, scale: 0.6 }, { x: 0, y: 0, scale: 1, duration: flight, ease: 'power1.inOut' })
    .to(icarus, { rotation: 0, duration: 1.2, ease: 'sine.out' }, flight - 1)
    .eventCallback('onComplete', () => gsap.set(icarus, { clearProps: 'transform' }));
}

/** Back to whatever the stylesheet says: aloft, hidden, or gone. */
export function resetIcarus(tower: HTMLElement): void {
  const icarus = tower.querySelector<HTMLElement>('.icarus');
  if (!icarus) return;
  const parts = icarus.querySelectorAll('.icarus__feather, .icarus__drip, .icarus__wax');
  gsap.killTweensOf([icarus, ...parts]);
  gsap.set([icarus, ...parts], { clearProps: 'transform,opacity,fill' });
  icarus.classList.remove('icarus--falling');
}

/**
 * The fall, for the sunrise timeline: the wax runs, the feathers come loose
 * and drift down, and he drops past the tower. Empty if he isn't up there.
 */
export function meltIcarus(tower: HTMLElement): gsap.core.Timeline {
  const timeline = gsap.timeline();
  const icarus = tower.querySelector<HTMLElement>('.icarus');
  if (!icarus || getComputedStyle(icarus).display === 'none') return timeline;
  const feathers = [...icarus.querySelectorAll<SVGGElement>('.icarus__feather')];
  const drips = icarus.querySelectorAll('.icarus__drip');
  const fall = window.innerHeight * 1.3;
  return timeline
    .to(icarus.querySelectorAll('.icarus__wax'), { fill: '#ffd84a', duration: 0.8, ease: 'power1.in' }, 0)
    .fromTo(drips, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.5)
    .to(drips, { y: 26, opacity: 0, duration: 0.9, ease: 'power2.in', stagger: 0.18 }, 0.6)
    .call(() => icarus.classList.add('icarus--falling'), [], 1)
    .to(
      feathers,
      {
        x: () => gsap.utils.random(-50, 50),
        y: () => gsap.utils.random(60, 180),
        rotation: () => gsap.utils.random(-160, 160),
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: () => gsap.utils.random(1.6, 2.6),
        ease: 'sine.in',
        stagger: { each: 0.06, from: 'random' },
      },
      1,
    )
    .to(icarus, { y: fall, rotation: 200, duration: 2.6, ease: 'power2.in' }, 1.5)
    .to(icarus, { opacity: 0, duration: 0.5 }, 3.6);
}
