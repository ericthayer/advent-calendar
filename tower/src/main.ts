import './styles/base.css';
import './styles/tower.css';
import './styles/sheets.css';
import './styles/gate.css';
import './styles/showcase.css';
import './styles/reel.css';
import './styles/sunrise.css';
import './styles/passersby.css';

import { announce, isComplete, quizPref, store } from './app';
import { config } from './data/config';
import { workFor } from './data/works';
import { installArt } from './lib/art';
import { listenForBabel } from './lib/babel';
import { listenForPalettes } from './lib/palette';
import { now, parseDayHash } from './lib/clock';
import { wait } from './lib/motion';

installArt();

import { type BabelTower, type StoreySelect } from './components/babel-tower';
import './components/babel-tower';
import { type ClimbLedger } from './components/climb-ledger';
import './components/climb-ledger';
import { type TriviaGate } from './components/trivia-gate';
import './components/trivia-gate';
import { type WorkShowcase } from './components/work-showcase';
import './components/work-showcase';

const tower = document.querySelector<BabelTower>('babel-tower')!;
const gate = document.querySelector<TriviaGate>('trivia-gate')!;
const showcase = document.querySelector<WorkShowcase>('work-showcase')!;
const ledger = document.querySelector<ClimbLedger>('climb-ledger')!;

document.querySelector('[data-author]')!.textContent = `${config.author}, ${config.year}`;

// Easter egg: type BABEL, or tap the title five times.
listenForBabel(document.querySelector('main')!, document.querySelector('.plate__title')!, announce);
// Each storey's stairs switch the page to that storey's colors.
listenForPalettes(tower, announce);

// --- Quiz on/off -----------------------------------------------------------

const quizToggle = document.querySelector<HTMLButtonElement>('#quiz-toggle')!;
function applyQuiz(on: boolean): void {
  document.documentElement.dataset.quiz = on ? 'on' : 'off';
  quizToggle.setAttribute('aria-checked', String(on));
}
quizToggle.addEventListener('click', () => quizPref.set(!quizPref.on));
quizPref.subscribe(applyQuiz);
applyQuiz(quizPref.on);

// --- Reaching the top -----------------------------------------------------

let complete = isComplete();
let celebrationDue = false;
store.subscribe(() => {
  const nowComplete = isComplete();
  if (nowComplete && !complete) celebrationDue = true;
  complete = nowComplete;
});

async function celebrateIfDue(): Promise<boolean> {
  if (!celebrationDue) return false;
  celebrationDue = false;
  await closeShowcase();
  announce(`You answered all ${config.days} questions. The prize is yours.`);
  await sunriseIfDue();
  ledger.open();
  return true;
}

// --- Day 24: the sun comes up ---------------------------------------------

const SUNRISE_SEEN = 'advent-tower:sunrise-seen';
/** ?sunrise plays the reward on load whatever the date, for checking it. */
const sunriseForced = new URLSearchParams(location.search).has('sunrise');
let sunriseDue = false;
/** Counts the visitor's own steps in progress, so the sun waits for them to finish. */
let busy = 0;

function sunriseSeen(): boolean {
  try {
    return localStorage.getItem(SUNRISE_SEEN) === '1';
  } catch {
    return false;
  }
}

async function sunriseIfDue(): Promise<boolean> {
  if (!sunriseDue) return false;
  sunriseDue = false;
  await closeShowcase();
  try {
    localStorage.setItem(SUNRISE_SEEN, '1');
  } catch {
    // Without storage the sun simply rises again next visit.
  }
  announce('Day 24. The sun is up over the tower, and people have come out on every story.');
  await tower.sunrise();
  return true;
}

// The toolbar's replay shows whenever the sun is up; the tower owns that state.
const sunReplay = document.querySelector<HTMLButtonElement>('#sun-replay')!;
sunReplay.addEventListener('click', () => void tower.sunrise());
const syncReplay = (): void => {
  sunReplay.hidden = !tower.hasAttribute('data-sunlit');
};
new MutationObserver(syncReplay).observe(tower, { attributes: true, attributeFilter: ['data-sunlit'] });
syncReplay();

tower.addEventListener('sun-reached', () => {
  if (sunriseSeen()) return tower.setSunlit(true);
  sunriseDue = true;
  if (!busy) void sunriseIfDue();
});

function forgetSunrise(): void {
  try {
    localStorage.removeItem(SUNRISE_SEEN);
  } catch {
    // Nothing was stored, so there is nothing to forget.
  }
}

// Skipped ahead to day 24, or here by ?sunrise: put the sun back behind its cloud and reseal day 24,
// so the reward plays in full when day 24 really comes. Earlier storeys stay as they are.
tower.addEventListener('sun-reset', () => {
  sunriseDue = false;
  forgetSunrise();
  if (sunriseForced) {
    const params = new URLSearchParams(location.search);
    params.delete('sunrise');
    const search = params.toString();
    history.replaceState(history.state, '', location.pathname + (search ? `?${search}` : '') + location.hash);
  }
  store.reseal(config.days, workFor(config.days).questionId);
  tower.setSunlit(false);
  announce(`The sun is back behind the cloud. Day ${config.days} is sealed again.`);
  // The reset sat on this door, so focus stays where the visitor was.
  tower.doorFor(config.days)?.focus({ preventScroll: true });
});

// Starting over forgets the sunrise too, so it plays again when day 24 is reached a second time.
ledger.addEventListener('climb-reset', forgetSunrise);

/** Runs one of the visitor's own steps, holding the sunrise until it is done. */
async function step(run: () => Promise<void>): Promise<void> {
  busy++;
  try {
    await run();
  } finally {
    busy--;
  }
}

// --- Doors, questions, the showcase ---------------------------------------

/** True while this page's own history entry holds the open showcase. */
let pushed = false;

function openShowcase(day: number, from?: HTMLElement | null): void {
  void showcase.show(day, from);
  history.pushState(null, '', `#day-${day}`);
  pushed = true;
}

/** Takes the storey out of the address: back over our own entry, or clear the hash. */
function leaveShowcaseUrl(): void {
  if (pushed) {
    pushed = false;
    history.back();
  } else if (location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function closeShowcase(): Promise<void> {
  if (!showcase.isOpen) return Promise.resolve();
  const door = showcase.current === null ? null : tower.doorFor(showcase.current);
  leaveShowcaseUrl();
  return showcase.hide(door);
}

/**
 * A sealed storey: ask its question (unless the quiz is off), and open the door once it is answered.
 * `watch` waits for the door to swing open; skip it when the showcase hides the tower.
 */
async function unseal(day: number, watch = true): Promise<boolean> {
  if (quizPref.on && !(await gate.ask(day))) return false;
  store.openEarly(day);
  if (!watch) return true;
  // Never wait on the animation for long: a throttled tab can stretch it.
  await Promise.race([tower.opened(day), wait(1200)]);
  await wait(150);
  return true;
}

tower.addEventListener('storey-select', (event) =>
  step(async () => {
    const { day, status, door } = (event as CustomEvent<StoreySelect>).detail;
    if (status === 'sealed' && !(await unseal(day))) return;
    if ((await celebrateIfDue()) || (await sunriseIfDue())) return;
    openShowcase(day, door.querySelector<HTMLElement>('.door__art'));
  }),
);

showcase.addEventListener('answer-request', async (event) => {
  await gate.ask((event as CustomEvent<{ day: number }>).detail.day);
  // The button that opened the question is gone once it is answered.
  if (!(await celebrateIfDue())) showcase.focusCurrent();
});

showcase.addEventListener('showcase-change', (event) => {
  const { day } = (event as CustomEvent<{ day: number }>).detail;
  if (location.hash !== `#day-${day}`) history.replaceState(null, '', `#day-${day}`);
});

// Next or previous onto a sealed day: the same question a door asks, then on to that day.
showcase.addEventListener('showcase-sealed', (event) =>
  step(async () => {
    const { day } = (event as CustomEvent<{ day: number }>).detail;
    if (!(await unseal(day, false)) || (await celebrateIfDue()) || (await sunriseIfDue())) return;
    showcase.goTo(day);
    showcase.focusCurrent();
  }),
);

showcase.addEventListener('showcase-dismiss', () => void closeShowcase());

// The browser can close the dialog itself (a second Escape); keep the address in step.
showcase.addEventListener('close', () => leaveShowcaseUrl(), true);

// A reset can reseal the storey being shown.
store.subscribe(() => {
  if (showcase.isOpen && showcase.current !== null && !store.isOpen(showcase.current, now())) void closeShowcase();
});

// --- Links to a storey: #day-7 --------------------------------------------

async function route(): Promise<void> {
  const day = parseDayHash(location.hash);
  if (day === null) {
    pushed = false;
    await closeShowcase();
    return;
  }
  if (store.isOpen(day, now())) {
    if (showcase.isOpen) showcase.goTo(day);
    else void showcase.show(day);
    return;
  }
  // A link to a storey that is still sealed leads to its question.
  history.replaceState(null, '', location.pathname + location.search);
  tower.doorFor(day)?.scrollIntoView({ block: 'center' });
  await step(async () => {
    if (!(await unseal(day)) || (await celebrateIfDue()) || (await sunriseIfDue())) return;
    openShowcase(day, tower.doorFor(day)?.querySelector<HTMLElement>('.door__art'));
  });
}

window.addEventListener('popstate', () => void route());

history.scrollRestoration = 'manual';
tower.scrollToClimb();
void route().then(() => {
  if (!tower.sunReached() && !sunriseForced) return;
  // A link straight to a storey is not interrupted; the sun waits for the next visit.
  if (sunriseForced || (!sunriseSeen() && parseDayHash(location.hash) === null)) {
    sunriseDue = true;
    void sunriseIfDue();
  } else tower.setSunlit(true);
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
}
