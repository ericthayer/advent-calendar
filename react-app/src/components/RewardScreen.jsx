import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { REWARD } from '../data/calendarData.js'
import { FULL_MOTION } from '../lib/motion.js'

/* ---------- The impossible staircase ---------- */

// A Penrose stair in isometric projection. In three dimensions the stair is an open
// spiral: 5 steps along +x, 5 along +y, 2 back along -x, 2 back along -y, always rising.
// The step height is chosen so the end of the spiral lands on the same point of the
// page as its start, and the climb appears to close into an endless loop.
const HALF_W = 44
const HALF_H = 22
const FLIGHTS = [
  [1, 0, 5],
  [0, 1, 5],
  [-1, 0, 2],
  [0, -1, 2],
]
const STEP_COUNT = FLIGHTS.reduce((sum, flight) => sum + flight[2], 0)
// Net travel is (+3, +3) in plan, which shifts the page position down by 6 * HALF_H.
// Rising by that same amount over the whole spiral cancels it exactly.
const RISE = (6 * HALF_H) / STEP_COUNT
const BLOCK = 30

function buildSteps() {
  const steps = []
  let x = 0
  let y = 0
  let k = 0
  for (const [dx, dy, n] of FLIGHTS) {
    for (let i = 0; i < n; i++) {
      steps.push({ k, depth: x + y, sx: (x - y) * HALF_W, sy: (x + y) * HALF_H - k * RISE })
      x += dx
      y += dy
      k += 1
    }
  }
  return steps
}

function Staircase({ walkerRef, hopRef }) {
  const steps = useMemo(buildSteps, [])
  const painted = useMemo(() => [...steps].sort((a, b) => a.depth - b.depth || a.k - b.k), [steps])
  return (
    <svg className="reward__stairs" viewBox="-250 -70 500 330" role="img" aria-label="A staircase that climbs forever and arrives where it began">
      {painted.map(({ k, sx, sy }) => (
        <g key={k} transform={`translate(${sx} ${sy})`}>
          <path d={`M${-HALF_W} 0 L0 ${HALF_H} V${HALF_H + BLOCK} L${-HALF_W} ${BLOCK} Z`} fill="var(--stone-2)" />
          <path d={`M${HALF_W} 0 L0 ${HALF_H} V${HALF_H + BLOCK} L${HALF_W} ${BLOCK} Z`} fill="var(--stone-1)" />
          <path d={`M0 ${-HALF_H} L${HALF_W} 0 L0 ${HALF_H} L${-HALF_W} 0 Z`} fill="var(--stone-4)" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d={`M${-HALF_W} 0 V${BLOCK} L0 ${HALF_H + BLOCK} L${HALF_W} ${BLOCK} V0`} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      ))}
      <g ref={walkerRef} transform={`translate(${steps[0].sx} ${steps[0].sy})`}>
        <ellipse cx="0" cy="0" rx="13" ry="6" fill="var(--ink)" opacity=".45" />
        <g ref={hopRef}>
          <path d="M-8 -2 L-5 -26 L5 -26 L8 -2 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.5" />
          <circle cx="0" cy="-34" r="7.5" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  )
}

/* ---------- Reward screen ---------- */

export default function RewardScreen({ correctCount, total, onClose }) {
  const dialogRef = useRef(null)
  const walkerRef = useRef(null)
  const hopRef = useRef(null)
  const titleId = useId()
  const [copied, setCopied] = useState(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()

    const mm = gsap.matchMedia(dialogRef)
    mm.add(FULL_MOTION, () => {
      gsap.from('[data-rise]', { y: 34, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' })

      // The climber takes every step upward and never gets any higher.
      const steps = buildSteps()
      const climb = gsap.timeline({ repeat: -1, defaults: { duration: 0.46, ease: 'power1.inOut' } })
      steps.forEach((step, i) => {
        const next = steps[(i + 1) % steps.length]
        climb
          .to(walkerRef.current, { attr: { transform: `translate(${next.sx} ${next.sy})` } })
          .to(hopRef.current, { y: -15, duration: 0.23, ease: 'power2.out', yoyo: true, repeat: 1 }, '<')
      })
      gsap.fromTo('.reward__halo', { rotate: 0 }, { rotate: 360, duration: 80, ease: 'none', repeat: -1 })
    })
    return () => mm.revert()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(REWARD.code)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const close = () => {
    dialogRef.current?.close()
    onClose()
  }

  let host = REWARD.redeemUrl
  try {
    host = new URL(REWARD.redeemUrl).host
  } catch {
    /* keep the raw value */
  }

  return (
    <dialog
      ref={dialogRef}
      className="reward"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
    >
      <div className="reward__inner">
        <div className="reward__art" data-rise>
          <div className="reward__halo" aria-hidden="true" />
          <Staircase walkerRef={walkerRef} hopRef={hopRef} />
        </div>

        <div className="reward__text">
          <h2 id={titleId} className="reward__title" data-rise>
            You reached the top
          </h2>
          <p className="reward__lead" data-rise>
            All {total} riddles answered, {correctCount} of them correctly. The stair keeps climbing, but you have earned a
            rest: {REWARD.offer.charAt(0).toLowerCase() + REWARD.offer.slice(1)}.
          </p>

          <div className="reward__code" data-rise>
            <p className="reward__code-label" id={`${titleId}-code`}>
              Your reward code
            </p>
            <output className="reward__code-value" aria-labelledby={`${titleId}-code`}>
              {REWARD.code}
            </output>
            <button type="button" className="button button--ink" onClick={copy}>
              {copied ? 'Copied' : 'Copy code'}
            </button>
            <span className="sr-only" role="status">
              {copied ? 'Reward code copied to the clipboard' : ''}
            </span>
          </div>

          <div className="reward__actions" data-rise>
            <a className="button button--gold button--large" href={REWARD.redeemUrl} target="_blank" rel="noreferrer">
              Redeem at {host}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <button type="button" className="button" onClick={close}>
              Back to the tower
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
