const query = matchMedia('(prefers-reduced-motion: reduce)');

export const reducedMotion = (): boolean => query.matches;

type TransitionDoc = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => { finished: Promise<void> };
};

/**
 * Runs a DOM update inside a same-document view transition when supported.
 * Falls back to an instant update (and skips the morph for reduced motion).
 */
export async function viewTransition(update: () => void | Promise<void>): Promise<void> {
  const doc = document as TransitionDoc;
  if (!doc.startViewTransition || reducedMotion()) {
    await update();
    return;
  }
  const transition = doc.startViewTransition(update);
  try {
    await transition.finished;
  } catch {
    /* skipped transitions still apply the update */
  }
}

/** Deterministic PRNG so scenery and answer order stay stable between visits. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
