import { activeCase } from '../game/case'
import { breakthroughResult, breakthroughSupported } from '../game/debrief'
import type { Game } from '../game/useGame'
import './Analysis.css'

const config = activeCase.breakthrough
const supportExhibit = config.supportingExhibit
  ? activeCase.exhibits.find((exhibit) => exhibit.id === config.supportingExhibit)
  : undefined
const anpr = activeCase.timelineEvents.find((event) => event.source === 'anpr')

export function Breakthrough({ game }: { game: Game }) {
  const { breakthrough, status, flags } = game.state
  const result = breakthroughResult(activeCase, game.state)
  const supported = breakthroughSupported(activeCase, game.state)
  const supportExamined =
    supportExhibit !== undefined && (status[supportExhibit.id] === 'examined' || status[supportExhibit.id] === 'flagged')
  const supportLost = config.supportingFlag ? Boolean(flags[config.supportingFlag]) : false
  const variant = supportExhibit?.variants?.find((v) => flags[v.flag])

  const feedback =
    result === 'correct'
      ? { tone: 'good', title: 'The right line of enquiry', text: config.feedbackCorrect }
      : result === 'correctUnsupported'
        ? { tone: 'warn', title: 'The right answer, without the evidence', text: config.feedbackUnsupported }
        : result === 'wrong'
          ? { tone: 'bad', title: 'That does not fit the evidence', text: config.feedbackWrong }
          : null

  return (
    <>
      <h1 className="screen-title">The breakthrough</h1>
      <p className="screen-sub">{config.prompt}</p>

      <div className="analysis-layout">
        <section className="panel">
          <h2 className="item-title">Whose device was it?</h2>
          <div className="choice-list">
            {config.options.map((option) => (
              <button
                key={option.id}
                className={`choice${breakthrough === option.id ? ' selected' : ''}`}
                onClick={() => game.chooseBreakthrough(option.id)}
              >
                {option.text}
              </button>
            ))}
          </div>

          {feedback && (
            <div className={`panel note ${feedback.tone}`}>
              <strong>{feedback.title}</strong>
              <p>{feedback.text}</p>
            </div>
          )}
        </section>

        <aside className="panel evidence-side">
          <h2 className="item-title">What you can rely on</h2>
          {supportExhibit && (
            <div className="evidence-note">
              <span className="exhibit-id">{supportExhibit.id}</span>
              <p>
                {supportLost
                  ? 'The router was powered down before its log was exported. The device record is gone.'
                  : supportExamined
                    ? (variant?.finding ?? supportExhibit.finding)
                    : 'The router log has not been examined yet.'}
              </p>
            </div>
          )}
          {anpr && (
            <div className="evidence-note">
              <span className="exhibit-id">ANPR</span>
              <p>{anpr.label}.</p>
            </div>
          )}
          <p className={`muted support-status${supported ? ' ok' : ''}`}>
            {supported
              ? 'The supporting evidence is on the bench.'
              : supportLost
                ? 'The supporting evidence was lost at the scene.'
                : 'The supporting evidence is not available yet.'}
          </p>
        </aside>
      </div>

      <div className="lab-actions">
        <span className="muted">
          {breakthrough
            ? 'You can change the line before you take it to interview.'
            : 'Pick the line of enquiry you will put to the suspect.'}
        </span>
        <button className="btn primary" disabled={!breakthrough} onClick={game.continueToInterview}>
          Take the line to interview
        </button>
      </div>
    </>
  )
}
