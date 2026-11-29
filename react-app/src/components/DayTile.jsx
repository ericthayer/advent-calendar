import { useCallback, useRef } from 'react'
import gsap from 'gsap'
import { TYPE_LABELS } from '../data/calendarData.js'
import { prefersReducedMotion } from '../lib/motion.js'

function Padlock() {
  return (
    <svg className="tile__lock" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="5" y="11" width="14" height="10" rx="1.5" fill="currentColor" />
      <path d="M12 14.5v3" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function DayTile({ entry, status, unlockDate, onSelect, register }) {
  const ref = useRef(null)
  const { day, title, type, images } = entry
  const kind = TYPE_LABELS[type]

  const setRef = useCallback(
    (element) => {
      ref.current = element
      register(day, element)
    },
    [day, register],
  )

  // The stone shifts toward you and the window light swells.
  const lift = (active) => {
    if (prefersReducedMotion() || !ref.current) return
    gsap.to(ref.current, {
      y: active ? -7 : 0,
      '--glow': active ? 1 : 0,
      duration: active ? 0.45 : 0.6,
      ease: active ? 'power2.out' : 'power3.out',
      overwrite: 'auto',
    })
  }

  const label =
    status === 'locked'
      ? `Day ${day}, locked. Opens ${unlockDate} at midnight Mountain Standard Time. Answer a Laws of UX riddle to enter early.`
      : status === 'unlocked'
        ? `Day ${day}, unlocked, not yet opened. ${kind}: ${title}`
        : `Day ${day}, opened. ${kind}: ${title}`

  return (
    <button
      ref={setRef}
      type="button"
      className={`tile tile--${status}`}
      data-day={day}
      aria-label={label}
      aria-haspopup="dialog"
      onClick={() => onSelect(day)}
      onPointerEnter={() => lift(true)}
      onPointerLeave={() => lift(false)}
      onFocus={() => lift(true)}
      onBlur={() => lift(false)}
    >
      {status !== 'locked' && images?.[0] && (
        <span className="tile__glimpse" style={{ backgroundImage: `url(${images[0]})` }} aria-hidden="true" />
      )}
      <span className="tile__light" aria-hidden="true" />
      <span className="tile__face">
        <span className="tile__numeral">{day}</span>
        {status === 'locked' ? (
          <>
            <Padlock />
            <span className="tile__note">Opens {unlockDate}</span>
          </>
        ) : (
          <>
            <span className="tile__kind">{kind}</span>
            <span className="tile__title">{title}</span>
          </>
        )}
      </span>
    </button>
  )
}
