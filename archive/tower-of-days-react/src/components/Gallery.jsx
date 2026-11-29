import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from '../lib/motion.js'

// A fullscreen horizontal carousel: drag, swipe, arrow keys or the buttons.
export default function Gallery({ images, title }) {
  const [index, setIndex] = useState(0)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const indexRef = useRef(0)
  const drag = useRef(null)
  const count = images.length

  const settle = useCallback((next, instant = false) => {
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport) return
    const quick = instant || prefersReducedMotion()
    gsap.to(track, {
      x: -next * viewport.clientWidth,
      duration: quick ? 0 : 0.85,
      ease: 'power3.out',
      overwrite: true,
    })
    // The plate you are leaving sinks back; the one arriving comes forward.
    gsap.to(track.children, {
      scale: (i) => (i === next ? 1 : 0.86),
      opacity: (i) => (i === next ? 1 : 0.35),
      duration: quick ? 0 : 0.85,
      ease: 'power3.out',
      overwrite: true,
    })
  }, [])

  const goTo = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(count - 1, next))
      indexRef.current = clamped
      setIndex(clamped)
      settle(clamped)
    },
    [count, settle],
  )

  useLayoutEffect(() => {
    settle(indexRef.current, true)
    const observer = new ResizeObserver(() => settle(indexRef.current, true))
    observer.observe(viewportRef.current)
    return () => observer.disconnect()
  }, [settle])

  // Arrow keys move the gallery from anywhere in the viewer, except while a
  // control that uses arrows itself (the code block, a radio group) has focus.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      if (event.altKey || event.metaKey || event.ctrlKey) return
      if (document.querySelector('dialog[open]')) return
      if (event.target.closest?.('pre, input, textarea, select')) return
      event.preventDefault()
      goTo(indexRef.current + (event.key === 'ArrowRight' ? 1 : -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo])

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const width = viewportRef.current.clientWidth
    drag.current = { startX: event.clientX, lastX: event.clientX, lastT: event.timeStamp, velocity: 0, width }
    event.currentTarget.setPointerCapture(event.pointerId)
    gsap.killTweensOf(trackRef.current, 'x')
  }

  const onPointerMove = (event) => {
    const state = drag.current
    if (!state) return
    let delta = event.clientX - state.startX
    const atEdge = (indexRef.current === 0 && delta > 0) || (indexRef.current === count - 1 && delta < 0)
    if (atEdge) delta *= 0.3
    const dt = event.timeStamp - state.lastT
    if (dt > 0) state.velocity = (event.clientX - state.lastX) / dt
    state.lastX = event.clientX
    state.lastT = event.timeStamp
    gsap.set(trackRef.current, { x: -indexRef.current * state.width + delta })
  }

  const onPointerUp = (event) => {
    const state = drag.current
    if (!state) return
    drag.current = null
    const delta = event.clientX - state.startX
    const flung = Math.abs(state.velocity) > 0.45
    const far = Math.abs(delta) > state.width * 0.18
    const step = far || flung ? (delta < 0 ? 1 : -1) : 0
    goTo(indexRef.current + (Math.abs(delta) > 6 ? step : 0))
  }

  return (
    <section className="gallery" aria-roledescription="carousel" aria-label={`Gallery for ${title}`}>
      <div
        className="gallery__viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <ul className="gallery__track" ref={trackRef}>
          {images.map((src, i) => (
            <li
              key={src}
              className="gallery__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== index}
            >
              <img src={src} alt={`${title}, plate ${i + 1}`} draggable="false" loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>

      <div className="gallery__controls">
        <button
          type="button"
          className="button button--round"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous plate"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        <p className="gallery__count" aria-hidden="true">
          Plate {index + 1} of {count}
        </p>
        <button
          type="button"
          className="button button--round"
          onClick={() => goTo(index + 1)}
          disabled={index === count - 1}
          aria-label="Next plate"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Plate {index + 1} of {count}
      </p>
    </section>
  )
}
