import { useCallback, useEffect, useId, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import Gallery from './Gallery.jsx'
import CodeBlock from './CodeBlock.jsx'
import { TYPE_LABELS } from '../data/calendarData.js'
import { FULL_MOTION, canViewTransition, prefersReducedMotion } from '../lib/motion.js'

// The tile's rectangle as an arch-shaped clip of the full screen.
function archClip(rect) {
  if (!rect) return 'inset(45% 45% 45% 45% round 999px 999px 0px 0px)'
  const right = window.innerWidth - rect.right
  const bottom = window.innerHeight - rect.bottom
  return `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round 999px 999px 0px 0px)`
}
const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)'

export default function ContentViewer({
  entry,
  total,
  originRect,
  riddleAnswered,
  answeredCount,
  onAnswerRiddle,
  onClose,
  backLabel = 'Back to the tower',
}) {
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const closing = useRef(false)
  const titleId = useId()
  const { day, type, title, description, body = [], images = [], gallery = [], liveLink, tags = [], code, language } = entry

  useLayoutEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    const mm = gsap.matchMedia(rootRef)
    mm.add(FULL_MOTION, () => {
      const usesViewTransition = canViewTransition()
      const open = gsap.timeline({ defaults: { ease: 'power3.out' } })
      // Where the View Transitions API is missing, GSAP opens the archway itself.
      if (!usesViewTransition) {
        open.fromTo(
          rootRef.current,
          { clipPath: archClip(originRect) },
          { clipPath: FULL_CLIP, duration: 0.8, ease: 'power3.inOut', clearProps: 'clipPath' },
        )
      }
      // The frame around the hero finishes the morph: a round-headed window squaring off slightly.
      open.from('.viewer__frame', { scale: 1.12, duration: 1.1, clearProps: 'transform' }, 0.1)
      open.from('[data-rise]', { y: 36, autoAlpha: 0, duration: 0.8, stagger: 0.07 }, usesViewTransition ? 0.4 : 0.45)
    })
    return () => mm.revert()
  }, [originRect])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    if (canViewTransition() || prefersReducedMotion()) return onClose()
    gsap.fromTo(
      rootRef.current,
      { clipPath: FULL_CLIP },
      { clipPath: archClip(originRect), duration: 0.55, ease: 'power3.inOut', onComplete: onClose },
    )
  }, [onClose, originRect])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
      event.preventDefault()
      close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  let host = ''
  try {
    host = liveLink ? new URL(liveLink).host : ''
  } catch {
    host = liveLink
  }

  return (
    <div className="viewer" ref={rootRef} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="viewer__bar">
        <button ref={closeRef} type="button" className="button" onClick={close}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 4v15M5 13l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          {backLabel}
        </button>
        <p className="viewer__place">
          Day {day} of {total}
        </p>
      </div>

      <article className="viewer__sheet">
        <div className="viewer__hero">
          <div className="viewer__frame">
            {images[0] ? <img src={images[0]} alt="" /> : <span className="viewer__numeral">{day}</span>}
          </div>
        </div>

        <div className="viewer__text">
          <p className="viewer__kind" data-rise>
            {TYPE_LABELS[type]}
          </p>
          <h2 id={titleId} className="viewer__title" data-rise>
            {title}
          </h2>
          <p className="viewer__lead" data-rise>
            {description}
          </p>

          {tags.length > 0 && (
            <ul className="viewer__tags" aria-label="Topics" data-rise>
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}

          {body.map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="viewer__paragraph" data-rise>
              {paragraph}
            </p>
          ))}

          {type === 'code' && code && (
            <div data-rise>
              <CodeBlock code={code} language={language} title={title} />
            </div>
          )}

          {type !== 'code' && images[1] && (
            <figure className="viewer__figure" data-rise>
              <img src={images[1]} alt={`${title}, detail`} loading="lazy" />
            </figure>
          )}

          {liveLink && (
            <p data-rise>
              <a className="button button--gold" href={liveLink} target="_blank" rel="noreferrer">
                {type === 'code' ? 'Open the demo' : 'See the live work'} at {host}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}

          {!riddleAnswered && (
            <aside className="viewer__riddle" data-rise>
              <p>
                This floor’s riddle is still unanswered. Answer all {total} to earn the reward at the top ({answeredCount} done
                so far).
              </p>
              <button type="button" className="button" onClick={onAnswerRiddle}>
                Answer the riddle of day {day}
              </button>
            </aside>
          )}
        </div>
      </article>

      {gallery.length > 0 && <Gallery images={gallery} title={title} />}
    </div>
  )
}
