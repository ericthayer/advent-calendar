import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Swings a door's two leaves open and brings up the light inside.
 * The stylesheet owns the resting states; this only animates between them.
 */
export function openDoor(door: HTMLElement): Promise<void> {
  const leaves = door.querySelectorAll<HTMLElement>('.door__leaf');
  const inside = door.querySelector<HTMLElement>('.door__inside');
  if (reducedMotion()) {
    gsap.fromTo([inside, ...leaves], { opacity: (i) => (i === 0 ? 0 : 1) }, { opacity: (i) => (i === 0 ? 1 : 0), duration: 0.3, clearProps: 'all' });
    return wait(300);
  }
  return new Promise((resolve) => {
    gsap
      .timeline({ onComplete: resolve })
      .fromTo(inside, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.in', clearProps: 'opacity' }, 0.1)
      .fromTo(
        leaves,
        { rotateY: 0 },
        { rotateY: (i) => (i === 0 ? -104 : 104), duration: 0.9, ease: 'back.out(1.3)', clearProps: 'transform' },
        0,
      )
      .fromTo(door, { scale: 1 }, { scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' }, 0);
  });
}

/** Clouds drift, and slide past the tower at different speeds as you climb. */
export function animateSky(tower: HTMLElement): void {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    tower.querySelectorAll<HTMLElement>('.cloud').forEach((cloud, index) => {
      const drift = 18 + (index % 4) * 10;
      gsap.to(cloud, { x: index % 2 ? drift : -drift, duration: 9 + (index % 5) * 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (cloud.closest('.summit')) return;
      // On scroll each sky cloud also slides in from its own edge as it reaches mid-screen and back out
      // as it leaves. xPercent, not x: x belongs to the drift above.
      const out = (cloud.style.left ? -1 : 1) * (30 + (index % 3) * 10);
      gsap
        .timeline({ scrollTrigger: { trigger: cloud, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
        .to(cloud, { yPercent: (index % 3) * 60 + 60, ease: 'none', duration: 1 }, 0)
        .fromTo(cloud, { xPercent: out }, { xPercent: 0, ease: 'sine.out', duration: 0.5 }, 0)
        .to(cloud, { xPercent: out, ease: 'sine.in', duration: 0.5 }, 0.5);
    });
  });
}

/** Feedback after an answer: the verdict settles in; a miss gets a small shake. */
export function answerFeedback(result: HTMLElement, chosen: HTMLElement, correct: boolean, leaving: HTMLElement[] = []): void {
  if (reducedMotion()) {
    leaving.forEach((row) => (row.hidden = true));
    return;
  }
  // The answers that no longer matter fold away, leaving the pick and the right one.
  gsap.to(leaving, {
    height: 0,
    opacity: 0,
    marginTop: (_, row: HTMLElement) => -parseFloat(getComputedStyle(row.parentElement!).rowGap || '0'),
    duration: 0.32,
    ease: 'power2.inOut',
    onComplete: () => leaving.forEach((row) => (row.hidden = true)),
  });
  gsap.from(result, { y: 14, opacity: 0, duration: 0.45, ease: 'power2.out', clearProps: 'all' });
  if (correct) gsap.fromTo(chosen, { scale: 1 }, { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1, clearProps: 'transform' });
  else gsap.fromTo(chosen, { x: 0 }, { x: 6, duration: 0.07, yoyo: true, repeat: 5, clearProps: 'transform' });
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export { gsap };
