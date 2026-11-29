import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { LAWS_OF_UX_URL } from '../data/triviaQuestions.js'
import { prefersReducedMotion } from '../lib/motion.js'

const LETTERS = ['A', 'B', 'C', 'D']

export default function TriviaModal({ question, opensFloor, answeredCount, total, onAnswer, onClose }) {
  const dialogRef = useRef(null)
  const panelRef = useRef(null)
  const continueRef = useRef(null)
  const closing = useRef(false)
  const titleId = useId()

  const [choice, setChoice] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const correct = submitted && choice === question.answer

  // Entrance: the panel swings up from below like a drawbridge being lowered into place.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
    if (prefersReducedMotion()) return
    const tween = gsap.fromTo(
      panelRef.current,
      { yPercent: 115, rotateX: -50, autoAlpha: 0 },
      { yPercent: 0, rotateX: 0, autoAlpha: 1, duration: 0.75, ease: 'power3.out', clearProps: 'transform' },
    )
    return () => tween.kill()
  }, [])

  useEffect(() => {
    if (submitted) continueRef.current?.focus()
  }, [submitted])

  // Exit: the panel retracts upward, then the dialog closes.
  const leave = (answered) => {
    if (closing.current) return
    closing.current = true
    const finish = () => {
      dialogRef.current?.close()
      onClose(answered)
    }
    if (prefersReducedMotion()) return finish()
    gsap.to(panelRef.current, { yPercent: -125, autoAlpha: 0, duration: 0.45, ease: 'power2.in', onComplete: finish })
  }

  const submit = (event) => {
    event.preventDefault()
    if (choice === null || submitted) return
    setSubmitted(true)
    onAnswer(question.day, choice, choice === question.answer)
  }

  // Escape: after answering it continues; before answering it turns back without unlocking.
  const onCancel = (event) => {
    event.preventDefault()
    leave(submitted)
  }

  const remaining = Math.max(0, total - answeredCount)

  return (
    <dialog ref={dialogRef} className="riddle" aria-labelledby={titleId} onCancel={onCancel}>
      <div className="riddle__panel" ref={panelRef}>
        <div className="riddle__keystone" aria-hidden="true">
          {question.day}
        </div>

        <form className="riddle__body" onSubmit={submit}>
          <p className="riddle__context">
            {opensFloor ? `Day ${question.day} is still sealed. Answer its riddle to enter early.` : `The riddle of day ${question.day}`}
          </p>

          <fieldset className="riddle__set" disabled={submitted}>
            <legend id={titleId} className="riddle__question">
              {question.question}
            </legend>
            <div className="riddle__options">
              {question.options.map((option, index) => {
                const isChoice = choice === index
                const isAnswer = submitted && index === question.answer
                return (
                  <label
                    key={option}
                    className={`option${isChoice ? ' is-chosen' : ''}${isAnswer ? ' is-answer' : ''}${
                      submitted && isChoice && !isAnswer ? ' is-wrong' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name={`riddle-${question.day}`}
                      value={index}
                      checked={isChoice}
                      onChange={() => setChoice(index)}
                    />
                    <span className="option__letter" aria-hidden="true">
                      {LETTERS[index]}
                    </span>
                    <span className="option__text">{option}</span>
                    {isAnswer && <span className="option__mark">Correct answer</span>}
                    {submitted && isChoice && !isAnswer && <span className="option__mark">Your answer</span>}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="riddle__result" role="status" aria-live="polite">
            {submitted && (
              <>
                <p className="riddle__verdict">
                  {correct ? 'Correct.' : 'Not quite, and the door opens anyway.'} <strong>{question.law}</strong>
                </p>
                <p className="riddle__explanation">{question.explanation}</p>
                <p className="riddle__tally">
                  {remaining === 0
                    ? 'That was the last riddle. Your reward is ready.'
                    : `${remaining} ${remaining === 1 ? 'riddle' : 'riddles'} left before the reward.`}{' '}
                  <a href={LAWS_OF_UX_URL} target="_blank" rel="noreferrer">
                    Read more at Laws of UX<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </p>
              </>
            )}
          </div>

          <div className="riddle__actions">
            {submitted ? (
              <button ref={continueRef} type="button" className="button button--ink" onClick={() => leave(true)}>
                {remaining === 0 ? 'See your reward' : opensFloor ? `Enter day ${question.day}` : 'Continue'}
              </button>
            ) : (
              <>
                <button type="submit" className="button button--ink" disabled={choice === null}>
                  Answer the riddle
                </button>
                <button type="button" className="button button--quiet" onClick={() => leave(false)}>
                  Turn back
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </dialog>
  )
}
