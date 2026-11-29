import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import calendarData, { TYPE_LABELS } from '../data/calendarData.js'
import triviaQuestions, { LAWS_OF_UX_URL } from '../data/triviaQuestions.js'
import { getNow, unlockTime } from '../hooks/useCalendarState.js'
import { FULL_MOTION, prefersReducedMotion } from '../lib/motion.js'

// The Ledger: the same 24 days as the Tower, laid out as a gapless bento grid of colour blocks.
// Colour encodes the kind of work; the foot of each block encodes its state.

const TOWER_URL = import.meta.env.VITE_TOWER_URL || 'index.html'

/* ---------- Grid plan ----------
   12 columns on wide screens. Each row of the plan adds up to 12:
   s = 3 columns, m = 4, wide = 6, tall = 3 columns × 2 rows, summit = 8. */
const PLAN = [
  { day: 1, size: 'tall' },
  { stat: 'riddles', size: 'tall' },
  { day: 2, size: 's' },
  { day: 3, size: 's' },
  { day: 4, size: 'wide' },
  { day: 5, size: 'm' },
  { day: 6, size: 'm' },
  { day: 7, size: 'm' },
  { stat: 'countdown', size: 'wide' },
  { day: 8, size: 's' },
  { day: 9, size: 's' },
  { day: 10, size: 's' },
  { day: 11, size: 's' },
  { day: 12, size: 'tall' },
  { day: 13, size: 'tall' },
  { day: 14, size: 'wide' },
  { day: 15, size: 'm' },
  { day: 16, size: 'm' },
  { day: 17, size: 'm' },
  { day: 18, size: 's' },
  { day: 19, size: 'wide' },
  { day: 20, size: 's' },
  { day: 21, size: 'wide' },
  { day: 22, size: 's' },
  { day: 23, size: 's' },
  { day: 24, size: 'summit' },
  { stat: 'reward', size: 'side' },
]

const BLOCK_COLOR = { 'case-study': 'sand', code: 'dust', 'design-process': 'sage' }

/* ---------- Icons ---------- */

function Icons() {
  return (
    <svg width="0" height="0" className="defs" aria-hidden="true" focusable="false">
      <symbol id="l-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 18 18 6M8 6h10v10" />
      </symbol>
      <symbol id="l-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" />
        <rect x="5" y="11" width="14" height="10" />
      </symbol>
      <symbol id="l-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </symbol>
      {/* Case study: a page with a magnified detail. */}
      <symbol id="l-case-study" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 6h22l8 8v28H8z" />
        <path d="M30 6v8h8" />
        <circle cx="21" cy="26" r="7" />
        <path d="m26 31 6 6" />
      </symbol>
      {/* Code: angle brackets around a slash. */}
      <symbol id="l-code" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M15 13 4 24l11 11M33 13l11 11-11 11M28 8 20 40" />
      </symbol>
      {/* Design process: three overlapping iterations. */}
      <symbol id="l-design-process" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="24" cy="24" r="20" />
        <circle cx="17" cy="20" r="8" />
        <circle cx="30" cy="20" r="8" />
        <circle cx="23" cy="31" r="7" />
      </symbol>
      <symbol id="l-tower" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M4 22h16M6 22V16h12v6M8 16v-5h8v5M10 11V6h4v5M12 6V2" />
      </symbol>
    </svg>
  )
}

const Icon = ({ id, size = 22, className }) => (
  <svg className={className} width={size} height={size} aria-hidden="true" focusable="false">
    <use href={`#l-${id}`} />
  </svg>
)

/* ---------- Day block ---------- */

function DayBlock({ entry, size, status, answer, unlockDate, onSelect, register }) {
  const { day, title, type, images } = entry
  const kind = TYPE_LABELS[type]
  const setRef = useCallback((element) => register(day, element), [day, register])
  const showsImage = status === 'opened' && images?.[0] && size !== 's' && size !== 'm'

  const label =
    status === 'locked'
      ? `Day ${day}, ${kind}, locked: ${title}. Opens ${unlockDate} at midnight Mountain Standard Time. Answer a Laws of UX riddle to open it early.`
      : `Day ${day}, ${kind}, ${status === 'opened' ? 'opened' : 'new'}: ${title}`

  const state =
    status === 'locked' ? `Opens ${unlockDate}` : status === 'opened' ? 'Opened' : 'New, not yet opened'
  const riddle = answer
    ? answer.correct
      ? 'Riddle solved'
      : 'Riddle missed'
    : status === 'locked'
      ? 'Or answer its riddle now'
      : 'Riddle open'

  return (
    <button
      ref={setRef}
      type="button"
      className={`blk blk--day blk--${size} c-${BLOCK_COLOR[type]} is-${status}`}
      data-day={day}
      aria-label={label}
      aria-haspopup="dialog"
      onClick={() => onSelect(day)}
    >
      <Icon id={type} size={48} className="ico" />
      <span className="num">
        {day}
        {status === 'unlocked' && <span className="badge">New</span>}
      </span>
      <span className="kind">{kind}</span>
      <span className={`lab${status === 'locked' ? ' lab--muted' : ''}`}>{title}</span>
      {showsImage && <span className="glimpse" style={{ backgroundImage: `url(${images[0]})` }} aria-hidden="true" />}
      <span className="foot-row">
        <span>
          {state}
          <br />
          {riddle}
        </span>
        <span className="arr">
          <Icon id={status === 'locked' ? 'lock' : status === 'opened' ? 'check' : 'arrow'} />
        </span>
      </span>
    </button>
  )
}

/* ---------- Stat blocks ---------- */

function RiddlesBlock({ calendar, onAskRiddle }) {
  const { total, answers, answeredCount } = calendar
  const next = calendarData.find((entry) => !answers[entry.day])?.day
  const correct = Object.values(answers).filter((answer) => answer.correct).length

  return (
    <section className="blk blk--tall c-char" aria-labelledby="riddles-h">
      <h2 id="riddles-h" className="blk-h">
        Laws of UX riddles
      </h2>
      <p className="num num--l">
        {answeredCount}
        <small>/{total}</small>
      </p>
      <p className="lab">
        Answered so far, {correct} of them right. Answer all {total} to earn a free year of Univia.
      </p>
      <ol className="squares" aria-label={`Riddle progress: ${answeredCount} of ${total} answered`}>
        {calendarData.map(({ day }) => {
          const answer = answers[day]
          const state = answer ? (answer.correct ? 'right' : 'wrong') : 'open'
          return <li key={day} className={`sq sq--${state}`} title={`Day ${day}: ${state}`} />
        })}
      </ol>
      <p className="legend" aria-hidden="true">
        <span><i className="sq sq--right" /> Right</span>
        <span><i className="sq sq--wrong" /> Missed</span>
        <span><i className="sq sq--open" /> Open</span>
      </p>
      {next ? (
        <button type="button" className="btn btn--yellow" onClick={() => onAskRiddle(next)}>
          Answer the riddle for day {next}
          <Icon id="arrow" size={18} className="arr" />
        </button>
      ) : (
        <p className="lab">Every riddle is answered.</p>
      )}
    </section>
  )
}

function useClock() {
  const [now, setNow] = useState(getNow)
  useEffect(() => {
    const id = window.setInterval(() => setNow(getNow()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

const pad = (n) => String(n).padStart(2, '0')

function CountdownBlock({ calendar }) {
  const now = useClock()
  const { total, year, formatUnlockDate } = calendar
  const nextDay = calendarData.find((entry) => unlockTime(entry.day, year) > now)?.day
  const openByDate = calendarData.filter((entry) => unlockTime(entry.day, year) <= now).length

  let readout = null
  if (nextDay) {
    const left = Math.max(0, unlockTime(nextDay, year) - now)
    const s = Math.floor(left / 1000)
    const days = Math.floor(s / 86400)
    readout = `${days > 0 ? `${days}d ` : ''}${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
  }

  return (
    <section className="blk blk--wide c-clay" aria-labelledby="count-h">
      <h2 id="count-h" className="blk-h">
        {nextDay ? `Day ${nextDay} opens in` : 'Every day is open'}
      </h2>
      {nextDay ? (
        <p className="tnum" role="timer" aria-live="off">
          {readout}
        </p>
      ) : (
        <p className="tnum">{total}/{total}</p>
      )}
      <ol className="dates" aria-label={`${openByDate} of ${total} days open by date`}>
        {calendarData.map(({ day }) => (
          <li key={day} className={unlockTime(day, year) <= now ? 'is-open' : ''} />
        ))}
      </ol>
      <p className="foot-row">
        <span>
          {nextDay ? `${formatUnlockDate(nextDay)}, midnight Mountain Standard Time` : `December ${year}`}
        </span>
        <span>{openByDate} of {total} open by date</span>
      </p>
    </section>
  )
}

function RewardBlock({ calendar, onOpenReward }) {
  const { total, answeredCount, rewardUnlocked } = calendar
  return (
    <section className={`blk blk--side ${rewardUnlocked ? 'c-sand' : 'c-gray'}`} aria-labelledby="reward-h">
      <h2 id="reward-h" className="blk-h">
        The reward
      </h2>
      <p className="lab lab--serif">A free year of Univia accessibility monitoring.</p>
      {rewardUnlocked ? (
        <button type="button" className="btn btn--ink" onClick={onOpenReward}>
          Claim your reward
          <Icon id="arrow" size={18} className="arr" />
        </button>
      ) : (
        <p className="foot-row">
          <span>{total - answeredCount} riddles to go</span>
          <span className="arr">
            <Icon id="lock" />
          </span>
        </p>
      )}
    </section>
  )
}

function LawsTicker() {
  const [paused, setPaused] = useState(false)
  // Alphabetical, so the list doesn't say which law belongs to which day.
  const laws = triviaQuestions.map((q) => q.law).sort((a, b) => a.localeCompare(b))
  const track = (hidden) => (
    <div className="ticker-track" aria-hidden={hidden || undefined}>
      {laws.map((law) => (
        <span key={law}>
          {law}
          <small aria-hidden="true">✳</small>
        </span>
      ))}
    </div>
  )
  return (
    <section className={`blk blk--full c-char-2 b-ticker${paused ? ' is-paused' : ''}`} aria-label="The 24 Laws of UX in the riddles">
      <a className="ticker" href={LAWS_OF_UX_URL} target="_blank" rel="noreferrer">
        <span className="sr-only">The 24 Laws of UX used in the riddles, at lawsofux.com (opens in a new tab)</span>
        {track(true)}
        {track(true)}
      </a>
      <button
        type="button"
        className="tick-ctl"
        aria-pressed={paused}
        aria-label={paused ? 'Play the list of laws' : 'Pause the list of laws'}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? '▶' : 'II'}
      </button>
    </section>
  )
}

/* ---------- Ledger ---------- */

export default function Ledger({ calendar, onSelect, onAskRiddle, registerTile, onOpenReward, inert }) {
  const rootRef = useRef(null)
  const { total, today, answeredCount, rewardUnlocked } = calendar

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(rootRef)
    mm.add(FULL_MOTION, () => {
      gsap.from('.intro > *', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
      // Only the blocks in the first screen rise in; everything below is already at rest.
      const firstScreen = gsap.utils
        .toArray('.ledger > .blk')
        .filter((block) => block.getBoundingClientRect().top < window.innerHeight)
      gsap.from(firstScreen, {
        y: 18,
        scale: 0.985,
        autoAlpha: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.035,
        delay: 0.15,
        clearProps: 'transform,opacity,visibility',
      })
    })
    return () => mm.revert()
  }, [])

  const goToToday = () => {
    const target = rootRef.current?.querySelector(today ? `[data-day="${today}"]` : '.ledger')
    target?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    if (today) target?.focus({ preventScroll: true })
  }

  const status = today
    ? `Day ${today} of ${total} is open`
    : `Day 1 opens ${calendar.formatUnlockDate(1)}`

  return (
    <div className="ledger-page" ref={rootRef} inert={inert}>
      <Icons />
      <div className="wrap">
        <header className="top">
          <p className="logo">
            <Icon id="tower" size={22} />
            The Tower of Days
          </p>
          <nav className="dirs" aria-label="Layouts">
            <a href={TOWER_URL}>01 Tower</a>
            <a href="#" aria-current="page">
              02 Ledger
            </a>
          </nav>
          <div className="top__actions">
            <span className="progress">
              Riddles {answeredCount}/{total}
            </span>
            {rewardUnlocked && (
              <button type="button" className="btn btn--yellow btn--small" onClick={onOpenReward}>
                Claim your reward
              </button>
            )}
            <button type="button" className="btn btn--line btn--small" onClick={goToToday}>
              {today ? `Go to day ${today}` : 'Go to day 1'}
            </button>
          </div>
        </header>

        <section className="intro">
          <h1>Twenty-four days of design and development work, one block at a time.</h1>
          <div className="intro__side">
            <p>
              <b>{status}.</b> A block opens each midnight in December, Mountain Standard Time. To open one early,
              answer its Laws of UX riddle. A wrong answer still opens it.
            </p>
            <ul className="key" aria-label="Colour key">
              {Object.entries(BLOCK_COLOR).map(([type, color]) => (
                <li key={type}>
                  <i className={`c-${color}`} aria-hidden="true" />
                  {TYPE_LABELS[type]}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <main className="ledger" aria-label={`Calendar days 1 to ${total}`}>
          {PLAN.map((item) => {
            if (item.stat === 'riddles') return <RiddlesBlock key="riddles" calendar={calendar} onAskRiddle={onAskRiddle} />
            if (item.stat === 'countdown') return <CountdownBlock key="countdown" calendar={calendar} />
            if (item.stat === 'reward') return <RewardBlock key="reward" calendar={calendar} onOpenReward={onOpenReward} />
            const entry = calendarData[item.day - 1]
            return (
              <DayBlock
                key={entry.day}
                entry={entry}
                size={item.size}
                status={calendar.getStatus(entry.day)}
                answer={calendar.answers[entry.day]}
                unlockDate={calendar.formatUnlockDate(entry.day)}
                onSelect={onSelect}
                register={registerTile}
              />
            )
          })}
          <LawsTicker />
        </main>

        <footer className="foot">
          <span>All content and images are placeholders.</span>
          <span>Progress is saved in this browser.</span>
        </footer>
      </div>
    </div>
  )
}
