import { activeCase } from '../game/case'
import type { Game } from '../game/useGame'
import './Analysis.css'

const keyExhibits = activeCase.lab.keyExhibits.map(
  (id) => activeCase.exhibits.find((exhibit) => exhibit.id === id)!,
)

export function Lab({ game }: { game: Game }) {
  const { status, collected } = game.state
  const examined = (id: string) => status[id] === 'examined' || status[id] === 'flagged'
  const done = keyExhibits.filter((exhibit) => examined(exhibit.id)).length

  return (
    <>
      <h1 className="screen-title">The lab</h1>
      <p className="screen-sub">{activeCase.lab.prompt}</p>

      <div className="lab-layout">
        <section className="panel lab-progress">
          <div className="lab-count">
            <strong>{done}</strong> of {keyExhibits.length} key results on the bench
          </div>
          <div className="progress-track" aria-hidden="true">
            <span style={{ width: `${(done / keyExhibits.length) * 100}%` }} />
          </div>
          <button className="btn primary" onClick={() => game.open('locker')}>
            Open the evidence locker
          </button>
          <p className="muted">
            Examining an exhibit takes in-game time. The clock keeps moving, and the inquest will not wait.
          </p>
        </section>

        <section className="panel">
          <h2 className="item-title">What the case needs</h2>
          <ul className="lab-list">
            {keyExhibits.map((exhibit) => {
              const isDone = examined(exhibit.id)
              const seized = collected.includes(exhibit.id)
              return (
                <li key={exhibit.id} className={isDone ? 'done' : ''}>
                  <span className="box" aria-hidden="true">
                    {isDone ? '✓' : ''}
                  </span>
                  <span className="lab-item">
                    <span className="exhibit-id">{exhibit.id}</span> {exhibit.label}
                  </span>
                  <span className="muted lab-state">
                    {isDone ? 'Examined' : seized ? 'Awaiting examination' : 'Not seized'}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <div className="lab-actions">
        {done < keyExhibits.length && (
          <span className="muted">
            You can take stock at any time. Every unexamined result is a gap the defence will find.
          </span>
        )}
        <button className="btn primary" onClick={game.fileLab}>
          Take stock and move to the breakthrough
        </button>
      </div>
    </>
  )
}
