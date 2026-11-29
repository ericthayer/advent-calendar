import { gsap, reducedMotion } from './motion';

const NAME = 'work-hero';

/**
 * Runs `update` (which shows or hides the showcase) so that the element
 * `from` appears to grow or shrink into the element `to` returns.
 *
 * Uses a view transition where the browser has them, a GSAP tween from the
 * old rectangle where it does not, and a plain swap under reduced motion.
 */
export function morph(update: () => void, from?: HTMLElement | null, to?: () => HTMLElement | null | undefined): Promise<void> {
  const still = reducedMotion();

  if (typeof document.startViewTransition === 'function' && !document.hidden) {
    if (from && !still) from.style.viewTransitionName = NAME;
    let target: HTMLElement | null | undefined;
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      from?.style.removeProperty('view-transition-name');
      update();
      target = to?.();
      if (target && !still) target.style.viewTransitionName = NAME;
    };
    const transition = document.startViewTransition(run);
    // A browser that is not drawing frames (a background tab) can sit on the
    // transition for seconds. The change itself must not wait for it.
    setTimeout(() => {
      if (done) return;
      run();
      target?.style.removeProperty('view-transition-name');
      transition.skipTransition();
    }, 500);
    // A transition cut short by the next one rejects `ready`; that is not an error.
    transition.ready.catch(() => undefined);
    transition.updateCallbackDone.catch(() => undefined);
    const finished = transition.finished
      .catch(() => undefined)
      .finally(() => target?.style.removeProperty('view-transition-name'));
    return Promise.race([finished, new Promise<void>((resolve) => setTimeout(resolve, 1500))]);
  }

  const start = from?.getBoundingClientRect();
  update();
  const target = to?.();
  if (!start || !target || still || !start.width) return Promise.resolve();
  const end = target.getBoundingClientRect();
  if (!end.width) return Promise.resolve();
  return new Promise((resolve) => {
    gsap.from(target, {
      x: start.left - end.left,
      y: start.top - end.top,
      scaleX: start.width / end.width,
      scaleY: start.height / end.height,
      transformOrigin: '0 0',
      duration: 0.5,
      ease: 'power3.out',
      clearProps: 'transform',
      onComplete: resolve,
    });
  });
}
