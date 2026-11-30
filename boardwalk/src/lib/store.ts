import { config } from '../config.js';
import { unlockedThrough } from './time.js';

export interface Answer {
  choice: number;
  correct: boolean;
  at: string;
}

interface State {
  v: 1;
  answers: Record<string, Answer>;
  early: number[];
  seen: number[];
  lastArrival: number;
  rewardShown: boolean;
  /** Easter eggs found, by id. Optional so older saves still load. */
  eggs: string[];
}

const blank = (): State => ({ v: 1, answers: {}, early: [], seen: [], lastArrival: 0, rewardShown: false, eggs: [] });

function load(): State {
  try {
    const raw = localStorage.getItem(config.storageKey);
    if (!raw) return blank();
    const parsed = JSON.parse(raw) as Partial<State>;
    return parsed.v === 1 ? { ...blank(), ...parsed } : blank();
  } catch {
    return blank();
  }
}

/** Player progress. Persists to localStorage; emits `change` on every commit. */
class Store extends EventTarget {
  #s: State = load();

  get answeredCount(): number {
    return Object.keys(this.#s.answers).length;
  }
  get correctCount(): number {
    return Object.values(this.#s.answers).filter((a) => a.correct).length;
  }
  get complete(): boolean {
    return this.answeredCount >= config.days;
  }
  get lastArrival(): number {
    return this.#s.lastArrival;
  }
  get rewardShown(): boolean {
    return this.#s.rewardShown;
  }

  get eggCount(): number {
    return this.#s.eggs.length;
  }

  answer(day: number): Answer | undefined {
    return this.#s.answers[String(day)];
  }
  isAnswered(day: number): boolean {
    return String(day) in this.#s.answers;
  }
  isEarly(day: number): boolean {
    return this.#s.early.includes(day);
  }
  isSeen(day: number): boolean {
    return this.#s.seen.includes(day);
  }

  /** Doors open by the clock, or early after a trivia answer. */
  isOpen(day: number): boolean {
    return day <= unlockedThrough() || this.isEarly(day);
  }

  recordAnswer(day: number, choice: number, correct: boolean): void {
    if (this.isAnswered(day)) return;
    this.#s.answers[String(day)] = { choice, correct, at: new Date().toISOString() };
    this.#commit();
  }
  unlockEarly(day: number): void {
    if (this.isEarly(day)) return;
    this.#s.early.push(day);
    this.#commit();
  }
  markSeen(day: number): void {
    if (this.isSeen(day)) return;
    this.#s.seen.push(day);
    this.#commit();
  }
  setArrival(day: number): void {
    this.#s.lastArrival = day;
    this.#commit();
  }
  /** Records an easter egg. Returns true the first time it is found. */
  findEgg(id: string): boolean {
    if (this.#s.eggs.includes(id)) return false;
    this.#s.eggs.push(id);
    this.#commit();
    return true;
  }
  setRewardShown(): void {
    this.#s.rewardShown = true;
    this.#commit();
  }

  #commit(): void {
    try {
      localStorage.setItem(config.storageKey, JSON.stringify(this.#s));
    } catch {
      /* private mode or quota: progress lives for this session only */
    }
    this.dispatchEvent(new Event('change'));
  }
}

export const store = new Store();
