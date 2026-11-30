/**
 * An easter egg. Once day 11 is open, Icarus takes off from the eleventh
 * storey and climbs to the summit, where he circles, just short of the top.
 * On day 24 the sun comes out, the wax on his wings melts, the feathers come
 * loose and he falls.
 *
 * The stylesheet owns his resting states (hidden, aloft, gone once the sun is
 * up); this file draws him and animates between them.
 */
import { icarusSvg } from './icarus-art';
import { gsap, reducedMotion } from './motion';

/** The storey he takes off from. */
export const ICARUS_DAY = 11;
const SEEN = 'advent-tower:icarus-seen';
/** The figure in its hover frame, which the stylesheet moves; the frame around it is script's to move. */
export function icarusHtml(): string {
  return `<div class="icarus" aria-hidden="true"><div class="icarus__hover">${icarusSvg()}</div></div>`;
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
  const feathers = [...icarus.querySelectorAll<SVGGElement>('.icarus__wing > .icarus__feather')];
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
