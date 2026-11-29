import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import Tower from './components/Tower.jsx'
import TriviaModal from './components/TriviaModal.jsx'
import ContentViewer from './components/ContentViewer.jsx'
import RewardScreen from './components/RewardScreen.jsx'
import useCalendarState from './hooks/useCalendarState.js'
import { getDay } from './data/calendarData.js'
import { getTrivia } from './data/triviaQuestions.js'
import { canViewTransition } from './lib/motion.js'

// `Layout` draws the calendar itself: the Tower (index.html) or the Ledger bento grid (ledger.html).
// Everything else (riddles, the fullscreen viewer, the reward) is shared.
export default function App({ Layout = Tower, backLabel }) {
  const calendar = useCalendarState()
  const [activeDay, setActiveDay] = useState(null)
  // { day, thenOpen }: thenOpen is true when the riddle guards a locked floor.
  const [trivia, setTrivia] = useState(null)
  const [rewardOpen, setRewardOpen] = useState(false)

  const tiles = useRef(new Map())
  const originRect = useRef(null)
  const latest = useRef(calendar)
  latest.current = calendar

  const registerTile = useCallback((day, element) => {
    if (element) tiles.current.set(day, element)
    else tiles.current.delete(day)
  }, [])

  const { markOpened, markRewardSeen } = calendar

  // Open a floor: the tower window hands its view-transition-name to the fullscreen
  // viewer, so the browser morphs the archway outward to fill the screen.
  const openDay = useCallback(
    (day) => {
      const tile = tiles.current.get(day)
      originRect.current = tile ? tile.getBoundingClientRect() : null
      const show = () =>
        flushSync(() => {
          setActiveDay(day)
          markOpened(day)
        })
      if (!tile || !canViewTransition()) return show()
      tile.style.viewTransitionName = 'archway'
      document.startViewTransition(() => {
        tile.style.viewTransitionName = ''
        show()
      })
    },
    [markOpened],
  )

  // Close: the reverse hand-off, so the archway collapses back into its window.
  const closeDay = useCallback(() => {
    const tile = tiles.current.get(activeDay)
    const hide = () => flushSync(() => setActiveDay(null))
    const restoreFocus = () => tile?.focus({ preventScroll: true })
    if (!tile || !canViewTransition()) {
      hide()
      restoreFocus()
      return
    }
    document.documentElement.classList.add('is-closing-floor')
    const transition = document.startViewTransition(() => {
      hide()
      tile.style.viewTransitionName = 'archway'
    })
    transition.finished.finally(() => {
      document.documentElement.classList.remove('is-closing-floor')
      tile.style.viewTransitionName = ''
      restoreFocus()
    })
  }, [activeDay])

  const selectDay = useCallback(
    (day) => {
      if (latest.current.isAvailable(day)) openDay(day)
      else setTrivia({ day, thenOpen: true })
    },
    [openDay],
  )

  const closeTrivia = useCallback(
    (answered) => {
      if (!trivia) return
      const { day, thenOpen } = trivia
      setTrivia(null)
      if (!answered) {
        if (thenOpen) tiles.current.get(day)?.focus({ preventScroll: true })
        return
      }
      const state = latest.current
      if (state.rewardUnlocked && !state.rewardSeen) setRewardOpen(true)
      else if (thenOpen) openDay(day)
    },
    [trivia, openDay],
  )

  // Ask a day's riddle directly. If the day is still locked, a finished riddle opens it.
  const askRiddle = useCallback(
    (day) => setTrivia({ day, thenOpen: !latest.current.isAvailable(day) }),
    [],
  )

  const openReward = useCallback(() => setRewardOpen(true), [])
  const closeReward = useCallback(() => {
    markRewardSeen()
    setRewardOpen(false)
  }, [markRewardSeen])

  // The tower keeps its scroll position underneath the fullscreen viewer.
  useEffect(() => {
    document.documentElement.classList.toggle('is-viewing', activeDay !== null)
  }, [activeDay])

  const entry = activeDay === null ? null : getDay(activeDay)
  const correctCount = Object.values(calendar.answers).filter((answer) => answer.correct).length

  return (
    <>
      <Layout
        calendar={calendar}
        onSelect={selectDay}
        onAskRiddle={askRiddle}
        registerTile={registerTile}
        onOpenReward={openReward}
        inert={activeDay !== null}
      />

      {entry && (
        <ContentViewer
          key={entry.day}
          entry={entry}
          total={calendar.total}
          originRect={originRect.current}
          riddleAnswered={calendar.isAnswered(entry.day)}
          answeredCount={calendar.answeredCount}
          onAnswerRiddle={() => setTrivia({ day: entry.day, thenOpen: false })}
          onClose={closeDay}
          backLabel={backLabel}
        />
      )}

      {trivia && (
        <TriviaModal
          key={trivia.day}
          question={getTrivia(trivia.day)}
          opensFloor={trivia.thenOpen}
          answeredCount={calendar.answeredCount}
          total={calendar.total}
          onAnswer={calendar.answerTrivia}
          onClose={closeTrivia}
        />
      )}

      {rewardOpen && (
        <RewardScreen correctCount={correctCount} total={calendar.total} onClose={closeReward} />
      )}
    </>
  )
}
