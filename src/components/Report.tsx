import { activeCase } from '../game/case'
import type { Game } from '../game/useGame'
import './Analysis.css'

const config = activeCase.report

export function Report({ game }: { game: Game }) {
  const { timelineLocked, wording, limitations, flags } = game.state
  const applicable = config.limitations.filter((limitation) => !limitation.whenFlag || flags[limitation.whenFlag])
  const canFile = timelineLocked && Boolean(wording)

  return (
    <>
      <h1 className="screen-title">The report</h1>
      <p className="screen-sub">{config.prompt}</p>

      {!timelineLocked && (
        <div className="panel callout-row">
          <span>A finding has to rest on a locked timeline. Lock the timeline before you file.</span>
          <button className="btn primary" onClick={() => game.open('timeline')}>
            Open the timeline
          </button>
        </div>
      )}

      <section className="panel report-section">
        <h2 className="item-title">The finding</h2>
        <div className="choice-list">
          {config.wordings.map((option) => (
            <button
              key={option.id}
              className={`choice${wording === option.id ? ' selected' : ''}`}
              onClick={() => game.setWording(option.id)}
            >
              {option.text}
            </button>
          ))}
        </div>
        <p className="muted">The finding is judged in the debrief, against what the evidence can actually carry.</p>
      </section>

      <section className="panel report-section">
        <h2 className="item-title">Limitations</h2>
        <p className="muted">
          Tick everything the court should know about the limits of the examination. Do not pad the list with matters
          that do not affect your analysis.
        </p>
        <div className="limitation-list">
          {applicable.map((limitation) => {
            const on = limitations.includes(limitation.id)
            return (
              <button
                key={limitation.id}
                className={`disclosure${on ? ' on' : ''}`}
                aria-pressed={on}
                onClick={() => game.toggleLimitation(limitation.id)}
              >
                <span className="box" aria-hidden="true">
                  {on ? '✓' : ''}
                </span>
                <span>{limitation.text}</span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="lab-actions">
        <span className="muted">
          {limitations.length} {limitations.length === 1 ? 'limitation' : 'limitations'} acknowledged
          {!timelineLocked && ' · timeline not locked'}
          {!wording && ' · no finding chosen'}
        </span>
        <button className="btn primary" disabled={!canFile} onClick={game.fileReport}>
          File the report
        </button>
      </div>
    </>
  )
}
