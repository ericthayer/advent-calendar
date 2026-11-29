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
      gsap.to(cloud, {
        yPercent: (index % 3) * 60 + 60,
        ease: 'none',
        scrollTrigger: { trigger: cloud, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });
  });
}

/** The cloud over the summit parts, uncovering the star. Resolves when it has. */
export function revealSummit(summit: HTMLElement): Promise<void> {
  const clouds = summit.querySelectorAll<HTMLElement>('.cloud');
  const star = summit.querySelector<HTMLElement>('.star');
  if (reducedMotion()) return Promise.resolve();
  gsap.killTweensOf(clouds);
  return new Promise((resolve) => {
    gsap
      .timeline({ onComplete: resolve })
      .to(clouds, { xPercent: (i) => (i % 2 ? 130 : -130), opacity: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.08 })
      .fromTo(star, { scale: 0.6, rotate: -40 }, { scale: 1, rotate: 0, duration: 1.8, ease: 'elastic.out(1, 0.6)' }, 0.5);
  });
}

/** A slow turn for the lit star. */
export function spinStar(star: Element): void {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.to(star, { rotate: 360, duration: 90, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
  });
}

/** Feedback after an answer: the verdict settles in; a miss gets a small shake. */
export function answerFeedback(result: HTMLElement, chosen: HTMLElement, correct: boolean): void {
  if (reducedMotion()) return;
  gsap.from(result, { y: 14, opacity: 0, duration: 0.45, ease: 'power2.out', clearProps: 'all' });
  if (correct) gsap.fromTo(chosen, { scale: 1 }, { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1, clearProps: 'transform' });
  else gsap.fromTo(chosen, { x: 0 }, { x: 6, duration: 0.07, yoyo: true, repeat: 5, clearProps: 'transform' });
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export { gsap };
