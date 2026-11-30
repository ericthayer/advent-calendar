/**
 * The day 24 reward. The camera climbs to the summit, the cloud parts, the
 * sun behind it rises and takes on colour, rays of colour sweep over the page, and the camera pans back
 * down the tower while people come out on every storey.
 *
 * The stylesheet owns the end state (babel-tower[data-sunlit]); this only
 * animates toward it, so skipping or reduced motion just stops here.
 */
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { meltIcarus, resetIcarus } from './icarus';
import { gsap, reducedMotion, wait } from './motion';

gsap.registerPlugin(ScrollToPlugin);

export type Sunrise = { done: Promise<void>; skip: () => void };

/** Puts the tower in, or out of, its sunlit end state with nothing in between. */
export function setSunlit(tower: HTMLElement, lit: boolean): void {
  tower.toggleAttribute('data-sunlit', lit);
  gsap.set(tower.querySelectorAll('.summit__sun, .sun__rays, .sun__face, .sun__spike, .person, .summit .cloud'), { clearProps: 'transform,opacity,filter' });
  tower.querySelector<HTMLElement>('.tower-rays')?.style.removeProperty('--reveal');
  resetIcarus(tower);
}

/** Keys that move focus or read the page; anything else means "let me drive". */
const PASSIVE_KEYS = new Set(['Tab', 'Shift', 'Alt', 'Control', 'Meta', 'Enter', ' ']);

export function playSunrise(tower: HTMLElement): Sunrise {
  const sun = tower.querySelector<HTMLElement>('.summit__sun')!;
  if (reducedMotion()) {
    setSunlit(tower, true);
    window.scrollTo({ top: Math.max(0, tower.getBoundingClientRect().top + window.scrollY - 16), behavior: 'instant' });
    return { done: wait(0), skip: () => undefined };
  }

  const people = [...tower.querySelectorAll<SVGElement>('.person')];
  const towerRays = tower.querySelector<HTMLElement>('.tower-rays')!;
  const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const sweep = document.createElement('div');
  sweep.className = 'sunrise-sweep';
  sweep.setAttribute('aria-hidden', 'true');
  const skipButton = document.createElement('button');
  skipButton.type = 'button';
  skipButton.className = 'button sunrise-skip';
  skipButton.textContent = 'Skip';
  document.body.append(sweep, skipButton);

  setSunlit(tower, true);
  tower.setAttribute('data-sunrise', 'playing');
  // Measured before anything is moved: where the camera stops, and where the sun then sits on screen.
  const summitY = Math.max(0, tower.getBoundingClientRect().top + window.scrollY - 16);
  const sunBox = sun.getBoundingClientRect();
  sweep.style.setProperty('--ray-y', `${(sunBox.top + window.scrollY + sunBox.height / 2 - summitY).toFixed(0)}px`);
  const cover = tower.querySelectorAll<HTMLElement>('.summit .cloud');
  gsap.killTweensOf(cover);
  gsap.set(cover, { x: 0, xPercent: 0, opacity: 1 });
  // Back to how it waited before day 24: small, uncoloured, behind the cloud.
  gsap.set(sun, { scale: 0.4, transformOrigin: '50% 100%', filter: 'grayscale(1)' });
  const face = tower.querySelector('.sun__face');
  gsap.set(face, { opacity: 0 });
  gsap.set(tower.querySelectorAll('.sun__spike'), { scale: 0.35, svgOrigin: '0 0' });
  gsap.set(people, { scaleY: 0, opacity: 0, transformOrigin: '50% 100%' });
  towerRays.style.setProperty('--reveal', '0px');

  let finish: () => void = () => undefined;
  const done = new Promise<void>((resolve) => (finish = resolve));
  const shown = new WeakSet<Element>();

  /** Lights the tower down to wherever the camera has got to. */
  const revealTo = () => {
    const edge = window.scrollY + window.innerHeight * 0.96;
    const top = towerRays.getBoundingClientRect().top + window.scrollY;
    towerRays.style.setProperty('--reveal', `${Math.max(0, edge - top).toFixed(0)}px`);
    for (const person of people) {
      if (shown.has(person) || person.getBoundingClientRect().top + window.scrollY > edge) continue;
      shown.add(person);
      gsap.to(person, { scaleY: 1, opacity: 1, duration: 0.55, ease: 'back.out(2.4)', delay: Math.random() * 0.2 });
    }
  };

  const distanceUp = Math.abs(window.scrollY - summitY);
  const pan = Math.min(11, Math.max(6, tower.offsetHeight / 480));
  const climb = Math.min(2.6, 0.4 + distanceUp / 1600);
  const rise = climb - 0.1;
  // The sun shines a moment at full strength before the camera goes back down.
  const descend = rise + 4.2;
  const timeline = gsap
    .timeline({ onComplete: () => end() })
    // Up to the summit.
    .to(window, { scrollTo: { y: summitY, autoKill: false }, duration: climb, ease: 'power2.inOut' }, 0)
    // The cloud parts, and the sun behind it rises, its colour coming in and its spikes opening out.
    .to(cover, { xPercent: (i) => (i % 2 ? 130 : -130), opacity: 0, duration: 2.2, ease: 'power2.inOut', stagger: 0.08 }, rise - 0.3)
    .to(sun, { scale: 1, duration: 2.2, ease: 'power3.out' }, rise + 0.3)
    .to(sun, { filter: 'grayscale(0)', duration: 1.6, ease: 'power1.inOut' }, rise + 0.5)
    // Its face appears only now.
    .to(face, { opacity: 1, duration: 1.2, ease: 'power1.out' }, rise + 0.9)
    .to(tower.querySelectorAll('.sun__spike'), { scale: 1, svgOrigin: '0 0', duration: 1.4, ease: 'back.out(1.8)', stagger: 0.04 }, rise + 0.7)
    .fromTo(tower.querySelector('.sun__rays'), { rotate: -50, svgOrigin: '0 0' }, { rotate: 0, svgOrigin: '0 0', duration: 2.8, ease: 'power2.out' }, rise + 0.5)
    // If Icarus is up there, the heat finds his wings.
    .add(meltIcarus(tower), rise + 1.6)
    // Colour floods out from it, over everything.
    .fromTo(sweep, { opacity: 0, '--ray-turn': '-30deg' }, { opacity: 0.62, '--ray-turn': '0deg', duration: 1.6, ease: 'power2.out' }, rise + 1.4)
    // And back down the tower, where everyone has come out to look.
    .to(sweep, { '--ray-y': '-30%', '--ray-turn': '24deg', duration: pan, ease: 'none' }, descend)
    .to(window, { scrollTo: { y: 'max', autoKill: false }, duration: pan, ease: 'power1.inOut', onUpdate: revealTo }, descend)
    .to(sweep, { opacity: 0, duration: 1.4, ease: 'power1.in' }, descend + pan - 1.4);

  const interrupt = (event: Event) => {
    if (event instanceof KeyboardEvent && PASSIVE_KEYS.has(event.key)) return;
    end();
  };
  const listeners: Array<[string, EventListener]> = [
    ['wheel', interrupt],
    ['touchstart', interrupt],
    ['keydown', interrupt],
  ];
  listeners.forEach(([type, listener]) => window.addEventListener(type, listener, { passive: true }));
  skipButton.addEventListener('click', () => end());
  skipButton.focus({ preventScroll: true });

  let ended = false;
  function end(): void {
    if (ended) return;
    ended = true;
    timeline.kill();
    gsap.killTweensOf(window);
    gsap.killTweensOf(people);
    listeners.forEach(([type, listener]) => window.removeEventListener(type, listener));
    sweep.remove();
    skipButton.remove();
    tower.removeAttribute('data-sunrise');
    setSunlit(tower, true);
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    finish();
  }

  return { done, skip: end };
}
