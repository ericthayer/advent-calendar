import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import DayTile from './DayTile.jsx'
import calendarData from '../data/calendarData.js'
import { FULL_MOTION, prefersReducedMotion } from '../lib/motion.js'

gsap.registerPlugin(ScrollTrigger)

/* ---------- Decorative architecture ---------- */

// Shared hatching, referenced by every ornament on the page.
function Hatching() {
  return (
    <svg className="defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="hatch-light" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width="6" height="6" fill="var(--stone-3)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--stone-1)" strokeWidth="1.1" />
        </pattern>
        <pattern id="hatch-dark" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
          <rect width="5" height="5" fill="var(--stone-1)" />
          <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink)" strokeWidth="2" />
        </pattern>
      </defs>
    </svg>
  )
}

// A tiny climber. Drawn upright on one stair and upside down on its twin.
function Figure({ x, y, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) ${flip ? 'rotate(180)' : ''}`} fill="var(--ink)">
      <circle cx="0" cy="-17" r="3.6" />
      <path d="M-4.5 0 L-2.5 -12 L2.5 -12 L4.5 0 Z" />
    </g>
  )
}

// One line of steps read two ways: a stair you climb from below, and the
// same stair hanging from the ceiling for someone whose "down" is your "up".
function Staircase({ mirrored }) {
  const steps = 8
  const run = 28
  const rise = 22
  let line = 'M8 190'
  for (let i = 0; i < steps; i++) line += ` h${run} v${-rise}`
  return (
    <svg
      className={`ornament ornament--stairs${mirrored ? ' ornament--mirrored' : ''}`}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <path d={`${line} V190 Z`} fill="url(#hatch-light)" />
      <path d={`${line} H8 Z`} fill="url(#hatch-dark)" />
      <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="miter" />
      <Figure x={8 + run * 2.5} y={190 - rise * 2} />
      <Figure x={8 + run * 5.5} y={190 - rise * 5} />
      <Figure x={8 + run * 3.5} y={190 - rise * 4} flip />
      <Figure x={8 + run * 6.5} y={190 - rise * 7} flip />
    </svg>
  )
}

function Arcade() {
  return (
    <svg className="ornament ornament--arcade" viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${12 + i * 76} 0)`}>
          <path d="M0 200V78a32 32 0 0 1 64 0V200Z" fill="url(#hatch-dark)" stroke="var(--ink)" strokeWidth="2" />
          <path d="M10 200V80a22 22 0 0 1 44 0V200Z" fill="var(--ink)" opacity=".55" />
          <path d="M-4 200h72" stroke="var(--stone-4)" strokeWidth="3" />
        </g>
      ))}
      <path d="M0 34h240M0 26h240" stroke="var(--stone-1)" strokeWidth="2" />
    </svg>
  )
}

const ORNAMENTS = [
  () => <Staircase />,
  () => <Arcade />,
  () => <Staircase mirrored />,
]
const Ornament = ({ variant }) => ORNAMENTS[variant % ORNAMENTS.length]()

// Floors that keep rising past Day 24, thinning into the mist.
function Summit() {
  return (
    <div className="summit" aria-hidden="true">
      {[5, 4, 3, 2, 1].map((n) => (
        <div key={n} className="summit__floor" style={{ '--n': n }}>
          <Arcade />
          <Arcade />
          <Arcade />
        </div>
      ))}
    </div>
  )
}

/* ---------- Tower ---------- */

export default function Tower({ calendar, onSelect, registerTile, onOpenReward, inert }) {
  const rootRef = useRef(null)
  const { total, today, answeredCount, rewardUnlocked } = calendar

  useLayoutEffect(() => {
    // Day 1 is at the bottom, so the visit begins at the foot of the tower.
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    window.scrollTo(0, document.documentElement.scrollHeight)

    const mm = gsap.matchMedia(rootRef)
    mm.add(FULL_MOTION, () => {
      // Entrance: the tower builds itself upward, each floor dropping onto the one below.
      const build = gsap.timeline({ defaults: { ease: 'power3.out' } })
      build
        .from('.plinth > *', { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1 })
        .from(
          '.floor',
          { y: -110, autoAlpha: 0, duration: 0.85, ease: 'back.out(1.3)', stagger: 0.075, clearProps: 'transform,opacity,visibility' },
          0.15,
        )

      // Parallax: the far layers lag behind the climb, so the tower reads as near and tall.
      gsap.utils.toArray('[data-depth]').forEach((layer) => {
        const travel = () => window.innerHeight * 0.3 * Number(layer.dataset.depth)
        gsap.fromTo(
          layer,
          { y: () => travel() },
          {
            y: () => -travel(),
            ease: 'none',
            scrollTrigger: {
              trigger: rootRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // The summit leans away as you approach it.
      gsap.fromTo(
        '.summit',
        { rotateX: 38 },
        {
          rotateX: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.summit', start: 'bottom bottom', end: 'top top', scrub: 0.7 },
        },
      )
    })
    return () => mm.revert()
  }, [])

  const scrollToDay = (day) => {
    const target = rootRef.current?.querySelector(day ? `[data-day="${day}"]` : '.plinth')
    target?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    if (day) target?.focus({ preventScroll: true })
  }

  return (
    <div className="tower" ref={rootRef} inert={inert}>
      <Hatching />

      <div className="backdrop" aria-hidden="true">
        <div className="backdrop__layer backdrop__sky" data-depth="0.35" />
        <div className="backdrop__layer backdrop__far" data-depth="0.7" />
        <div className="backdrop__layer backdrop__mist" data-depth="1.15" />
      </div>

      <header className="bar">
        <p className="bar__name">The Tower of Days</p>
        <div className="bar__actions">
          <p className="bar__progress">
            <span aria-hidden="true" className="bar__meter" style={{ '--fill': answeredCount / total }} />
            Riddles answered: {answeredCount} of {total}
          </p>
          {rewardUnlocked && (
            <button type="button" className="button button--gold" onClick={onOpenReward}>
              Claim your reward
            </button>
          )}
          <button type="button" className="button" onClick={() => scrollToDay(today)}>
            {today ? `Go to day ${today}` : 'Go to the base'}
          </button>
        </div>
      </header>

      <main className="tower__body">
        <section className="plinth" aria-labelledby="tower-title">
          <h1 id="tower-title" className="plinth__title">
            The Tower of Days
          </h1>
          <p className="plinth__lead">
            Twenty-four floors of design and development work from {calendar.year}. A floor opens each midnight in
            December, Mountain Standard Time. To climb ahead of the date, answer that floor’s riddle from the Laws
            of UX. A wrong answer still opens the door.
          </p>
          <p className="plinth__hint">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M12 20V5M5 11l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            Day 1 is just above. Scroll up to climb.
          </p>
        </section>

        <ol className="floors" aria-label="Calendar days, from Day 1 at the base to Day 24 at the top">
          {calendarData.map((entry) => (
            <li
              key={entry.day}
              className={`floor floor--${entry.day % 2 ? 'left' : 'right'}`}
              style={{ '--day': entry.day }}
            >
              <div className="floor__ledge" aria-hidden="true" />
              <div className="floor__wall">
                <div className="floor__wing floor__wing--a">
                  <Ornament variant={entry.day} />
                </div>
                <DayTile
                  entry={entry}
                  status={calendar.getStatus(entry.day)}
                  unlockDate={calendar.formatUnlockDate(entry.day)}
                  onSelect={onSelect}
                  register={registerTile}
                />
                <div className="floor__wing floor__wing--b">
                  <Ornament variant={entry.day + 1} />
                  <Ornament variant={entry.day + 2} />
                </div>
              </div>
            </li>
          ))}
        </ol>

        <Summit />
      </main>
    </div>
  )
}
