import { config } from '../config.js';

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export type SkyPhase = 'day' | 'dusk' | 'night';

const DAY_MS = 86_400_000;

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: config.timeZone,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hourCycle: 'h23',
});

/** Preview builds (BW_PREVIEW=1) mark <html data-preview> to allow time travel off localhost. */
export const isPreview = document.documentElement.dataset.preview === 'true';

/**
 * Time travel for QA: `?now=2026-12-10T08:00:00-07:00` or `#dec-10`.
 * Honoured on localhost and in preview builds only.
 */
const offsetMs = ((): number => {
  const host = location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost');
  const day = /^#dec-(\d{1,2})$/.exec(location.hash)?.[1];
  const param =
    new URLSearchParams(location.search).get('now') ??
    (day ? `${config.year}-12-${day.padStart(2, '0')}T09:00:00-07:00` : null);
  if (!(isLocal || isPreview) || !param) return 0;
  const target = Date.parse(param);
  return Number.isNaN(target) ? 0 : target - Date.now();
})();

export const now = (): Date => new Date(Date.now() + offsetMs);

export function zonedParts(date: Date): ZonedParts {
  const parts: Record<string, number> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }
  return {
    year: parts.year ?? 0,
    month: parts.month ?? 0,
    day: parts.day ?? 0,
    hour: (parts.hour ?? 0) % 24,
    minute: parts.minute ?? 0,
    second: parts.second ?? 0,
  };
}

/** Highest calendar day whose doors have opened by date (0 = none yet). */
export function unlockedThrough(date: Date = now()): number {
  const z = zonedParts(date);
  if (z.year > config.year) return config.days;
  if (z.year < config.year || z.month < config.month) return 0;
  return Math.min(z.day, config.days);
}

/** Whole calendar days from today (zoned) until a December day opens. */
export function daysUntil(day: number, date: Date = now()): number {
  const z = zonedParts(date);
  const today = Date.UTC(z.year, z.month - 1, z.day);
  const target = Date.UTC(config.year, config.month - 1, day);
  return Math.max(0, Math.round((target - today) / DAY_MS));
}

export function msUntilNextMidnight(date: Date = now()): number {
  const z = zonedParts(date);
  const elapsed = (z.hour * 3600 + z.minute * 60 + z.second) * 1000 + date.getMilliseconds();
  return DAY_MS - elapsed;
}

/** Countdown to the next door, or null once every door is open. */
export function nextDoor(date: Date = now()): { day: number; ms: number } | null {
  const day = unlockedThrough(date) + 1;
  if (day > config.days) return null;
  const wait = daysUntil(day, date);
  return { day, ms: msUntilNextMidnight(date) + Math.max(0, wait - 1) * DAY_MS };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86_400);
  const hms = [Math.floor((total % 86_400) / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return d > 0 ? `${d}d ${hms}` : hms;
}

export function skyPhase(date: Date = now()): SkyPhase {
  const { hour } = zonedParts(date);
  if (hour >= 7 && hour < 16) return 'day';
  if (hour >= 16 && hour < 18) return 'dusk';
  if (hour >= 5 && hour < 7) return 'dusk';
  return 'night';
}
