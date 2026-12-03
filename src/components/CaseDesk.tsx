import { activeCase } from '../game/case'
import type { ExhibitStatus } from '../game/types'
import { devMode, type Game } from '../game/useGame'
import './CaseDesk.css'

const statusChip: Record<ExhibitStatus, { label: string; tone: string }> = {
  unexamined: { label: 'Not examined', tone: '' },
  examined: { label: 'Examined', tone: 'ok' },
  'at-lab': { label: 'At lab', tone: 'wait' },
  flagged: { label: 'Flagged', tone: 'alert' },
}

function duration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')
}

export function CaseDesk({ game }: { game: Game }) {
  const { status, notes, collected, flags } = game.state

  return (
    <>
      <h1 className="screen-title">Exhibits</h1>
      <p className="screen-sub">
        Examining an exhibit takes in-game time. Flag anything you want to come back to. Anything you left at the scene
        never reached the lab.
      </p>

      <div className="exhibit-grid">
        {activeCase.exhibits.map((exhibit) => {
          const s = status[exhibit.id]
          const chip = statusChip[s]
          const variant = exhibit.variants?.find((v) => flags[v.flag])
          return (
            <article key={exhibit.id} className={`panel exhibit${s === 'flagged' ? ' flagged' : ''}`}>
              <div className="exhibit-head">
                <span className="exhibit-id">{exhibit.id}</span>
                <span className="exhibit-chips">
                  {variant && <span className="chip alert">Handling affected result</span>}
                  <span className={`chip ${chip.tone}`}>{chip.label}</span>
                </span>
              </div>
              <h2 className="exhibit-name">{exhibit.label}</h2>
              <p className="muted exhibit-desc">{exhibit.description}</p>

              {s === 'unexamined' ? (
                devMode || collected.includes(exhibit.id) ? (
                  <button className="btn" onClick={() => game.examine(exhibit.id)}>
                    Examine · {duration(exhibit.examineMinutes)}
                  </button>
                ) : (
                  <span className="chip alert">Not seized from the scene</span>
                )
              ) : (
                <>
                  <p className="exhibit-finding">{variant?.finding ?? exhibit.finding}</p>
                  <button className="btn" onClick={() => game.toggleFlag(exhibit.id)}>
                    {s === 'flagged' ? 'Remove flag' : 'Flag'}
                  </button>
                </>
              )}
            </article>
          )
        })}
      </div>

      <section className="panel notes">
        <label htmlFor="case-notes" className="notes-label">
          Case notes
        </label>
        <textarea
          id="case-notes"
          value={notes}
          onChange={(e) => game.setNotes(e.target.value)}
          placeholder="watch HR at 00:31 = 47? she couldn't have searched that"
        />
      </section>
    </>
  )
}
