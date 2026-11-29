import { useCallback, useEffect, useMemo, useState } from 'react'
import { CALENDAR_CONFIG } from '../data/calendarData.js'

const STORAGE_KEY = 'tower-of-days:v1'
const HOUR = 3600 * 1000
const EMPTY = { opened: [], answers: {}, rewardSeen: false }

/* ---------- Time ---------- */

// For testing, append ?now=2026-12-10T08:00:00-07:00 to the URL to pretend it is that moment.
function readNowOverride() {
  try {
    const value = new URLSearchParams(window.location.search).get('now')
    const time = value ? Date.parse(value) : NaN
    return Number.isNaN(time) ? null : time
  } catch {
    return null
  }
}
const nowOverride = typeof window === 'undefined' ? null : readNowOverride()
const startedAt = Date.now()
// With an override the clock still runs forward from the pretended moment.
export const getNow = () => (nowOverride === null ? Date.now() : nowOverride + (Date.now() - startedAt))

// The calendar year as seen from the Mountain Standard Time zone.
export function calendarYear(now = getNow()) {
  if (CALENDAR_CONFIG.year) return CALENDAR_CONFIG.year
  return new Date(now + CALENDAR_CONFIG.utcOffsetHours * HOUR).getUTCFullYear()
}

// Midnight MST (UTC-7) at the start of the given day is 07:00 UTC on the same date.
export function unlockTime(day, year = calendarYear()) {
  return Date.UTC(year, CALENDAR_CONFIG.monthIndex, day, -CALENDAR_CONFIG.utcOffsetHours, 0, 0)
}

// America/Phoenix stays on MST all year, so Intl formats the date in fixed UTC-7.
const unlockFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  timeZone: 'America/Phoenix',
})
export const formatUnlockDate = (day, year) => unlockFormatter.format(new Date(unlockTime(day, year)))

/* ---------- Storage ---------- */

function load() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const data = JSON.parse(raw)
    return {
      opened: Array.isArray(data.opened) ? data.opened : [],
      answers: data.answers && typeof data.answers === 'object' ? data.answers : {},
      rewardSeen: Boolean(data.rewardSeen),
    }
  } catch {
    return EMPTY
  }
}

function save(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage is blocked or full. The calendar keeps working for this visit.
  }
}

/* ---------- Hook ---------- */

export default function useCalendarState() {
  const [state, setState] = useState(load)
  const [now, setNow] = useState(getNow)
  const year = calendarYear(now)
  const total = CALENDAR_CONFIG.totalDays

  useEffect(() => save(state), [state])

  // Keep two open tabs in agreement.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setState(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Wake up at the next midnight MST, and whenever the tab comes back into view.
  useEffect(() => {
    const refresh = () => setNow(getNow())
    let next = Infinity
    for (let day = 1; day <= total; day++) {
      const time = unlockTime(day, year)
      if (time > now && time < next) next = time
    }
    const delay = Math.min(next - now + 250, 2 ** 31 - 1)
    const timer = Number.isFinite(delay) ? window.setTimeout(refresh, delay) : null
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      if (timer) window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [now, year, total])

  const isDateUnlocked = useCallback((day) => now >= unlockTime(day, year), [now, year])
  const isAnswered = useCallback((day) => Boolean(state.answers[day]), [state.answers])
  // A floor is open to enter once its date has come or its riddle has been answered.
  const isAvailable = useCallback(
    (day) => isDateUnlocked(day) || isAnswered(day),
    [isDateUnlocked, isAnswered],
  )
  const getStatus = useCallback(
    (day) => {
      if (!isAvailable(day)) return 'locked'
      return state.opened.includes(day) ? 'opened' : 'unlocked'
    },
    [isAvailable, state.opened],
  )

  const markOpened = useCallback((day) => {
    setState((current) =>
      current.opened.includes(day) ? current : { ...current, opened: [...current.opened, day] },
    )
  }, [])

  const answerTrivia = useCallback((day, choice, correct) => {
    setState((current) =>
      current.answers[day]
        ? current
        : { ...current, answers: { ...current.answers, [day]: { choice, correct, at: Date.now() } } },
    )
  }, [])

  const markRewardSeen = useCallback(() => {
    setState((current) => (current.rewardSeen ? current : { ...current, rewardSeen: true }))
  }, [])

  const reset = useCallback(() => setState(EMPTY), [])

  const answeredCount = useMemo(
    () => Object.keys(state.answers).filter((day) => Number(day) >= 1 && Number(day) <= total).length,
    [state.answers, total],
  )

  // The highest floor whose date has come, or 0 before December 1.
  const today = useMemo(() => {
    let latest = 0
    for (let day = 1; day <= total; day++) if (isDateUnlocked(day)) latest = day
    return latest
  }, [isDateUnlocked, total])

  return {
    year,
    total,
    today,
    answers: state.answers,
    answeredCount,
    rewardUnlocked: answeredCount >= total,
    rewardSeen: state.rewardSeen,
    getStatus,
    isAvailable,
    isAnswered,
    isDateUnlocked,
    formatUnlockDate: (day) => formatUnlockDate(day, year),
    markOpened,
    answerTrivia,
    markRewardSeen,
    reset,
  }
}
