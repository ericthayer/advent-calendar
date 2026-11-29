import { config } from '../data/config';

const DECEMBER = 11;

/** The moment storey `day` opens, as epoch milliseconds. */
export function unlockInstant(day: number): number {
  return Date.UTC(config.year, DECEMBER, day, -config.utcOffsetHours);
}

export function isUnlocked(day: number, t: number): boolean {
  return t >= unlockInstant(day);
}

/** The next storey still waiting on the clock, or null once all have opened. */
export function nextUnlock(t: number): { day: number; at: number } | null {
  for (let day = 1; day <= config.days; day++) {
    const at = unlockInstant(day);
    if (t < at) return { day, at };
  }
  return null;
}

/** Reads a storey number from a URL hash such as "#day-7". */
export function parseDayHash(hash: string): number | null {
  const match = /^#day-(\d{1,2})$/.exec(hash);
  if (!match) return null;
  const day = Number(match[1]);
  return day >= 1 && day <= config.days ? day : null;
}

// In development, ?now=2026-12-07T06:59:50Z pretends that is the current
// time. The pretend clock keeps ticking, so unlocking can be watched.
let skew = 0;
if (import.meta.env?.DEV && typeof location !== 'undefined') {
  const pretend = Date.parse(new URLSearchParams(location.search).get('now') ?? '');
  if (!Number.isNaN(pretend)) skew = pretend - Date.now();
}

export function now(): number {
  return Date.now() + skew;
}
