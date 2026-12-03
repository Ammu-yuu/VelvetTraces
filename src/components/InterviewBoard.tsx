import { activeCase } from '../game/case'
import type { Game } from '../game/useGame'
import './Analysis.css'

const config = activeCase.interview

export function InterviewBoard({ game }: { game: Game }) {
  const { disclosures, interviewComplete } = game.state
  const sound = config.options.filter((option) => option.sound && disclosures.includes(option.id))
  const unsound = config.options.filter((option) => !option.sound && disclosures.includes(option.id))
  const passed = sound.length >= config.soundToPass && unsound.length === 0

  return (
    <>
      <h1 className="screen-title">The interview</h1>
      <p className="screen-sub">{config.prompt}</p>

      {!interviewComplete ? (
        <>
          <div className="disclosure-list">
            {config.options.map((option) => {
              const on = disclosures.includes(option.id)
              return (
                <button
                  key={option.id}
                  className={`disclosure${on ? ' on' : ''}`}
                  aria-pressed={on}
                  onClick={() => game.toggleDisclosure(option.id)}
                >
                  <span className="box" aria-hidden="true">
                    {on ? '✓' : ''}
                  </span>
                  <span>{option.text}</span>
                </button>
              )
            })}
          </div>

          <div className="lab-actions">
            <span className="muted">
              {disclosures.length} selected · {config.soundToPass} sound disclosures make a strong interview
            </span>
            <button
              className="btn primary"
              disabled={disclosures.length === 0}
              onClick={game.beginInterview}
            >
              Begin the interview
            </button>
          </div>
        </>
      ) : (
        <>
          <div className={`panel note ${passed ? 'good' : 'warn'}`}>
            <strong>
              {passed
                ? 'A fair, focused interview'
                : unsound.length > 0
                  ? 'The interview is vulnerable'
                  : 'You held too much back'}
            </strong>
            <p>
              {passed
                ? 'You gave Vell enough to answer, and nothing he could use to attack the process. His account contradicts the router and the ANPR.'
                : unsound.length > 0
                  ? 'You disclosed material you could not support. His solicitor now has grounds to attack the interview.'
                  : 'You withheld the evidence he needed to explain. The interview looks like an ambush, and his answers may be excluded.'}
            </p>
          </div>

          <ul className="feedback-list">
            {config.options.map((option) => {
              const on = disclosures.includes(option.id)
              const tone = on ? (option.sound ? 'ok' : 'alert') : option.sound ? 'wait' : ''
              const label = on ? (option.sound ? 'Disclosed' : 'Should not have been said') : option.sound ? 'Missed' : 'Not said'
              return (
                <li key={option.id}>
                  <div className="feedback-head">
                    <span className={`chip ${tone}`}>{label}</span>
                    <span>{option.text}</span>
                  </div>
                  <p className="muted">{option.feedback}</p>
                </li>
              )
            })}
          </ul>

          <div className="lab-actions">
            <span className="muted">
              {sound.length} sound · {unsound.length} unsound
            </span>
            <button className="btn primary" onClick={game.continueToReport}>
              Write up the interview
            </button>
          </div>
        </>
      )}
    </>
  )
}
