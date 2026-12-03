import { activeCase } from '../game/case'
import { debrief } from '../game/debrief'
import type { Game } from '../game/useGame'
import './Analysis.css'

function gradeTone(grade: string | null) {
  return grade === 'good' ? 'ok' : grade === 'bad' ? 'alert' : grade === 'poor' ? 'wait' : ''
}

export function Debrief({ game }: { game: Game }) {
  const report = debrief(activeCase, game.state)
  const percent = report.max ? Math.round((report.score / report.max) * 100) : 0

  return (
    <>
      <div className="story-card debrief-intro">
        <div className="exhibit-id">Case {activeCase.info.number} · Report filed</div>
        <h1 className="screen-title">The file goes to the CPS</h1>
        <p>{report.outcome}</p>
        <div className="score-head">
          <span className={`rating ${report.rating.toLowerCase()}`}>{report.rating}</span>
          <span className="mono">
            Execution {report.score} / {report.max} · {percent}%
          </span>
        </div>
      </div>

      <div className="debrief-grid">
        <section className="panel">
          <h2 className="item-title">Score</h2>
          {report.lines.map((line) => (
            <div key={line.title} className="score-line">
              <div className="score-line-head">
                <span>{line.title}</span>
                <span className="mono">
                  {line.score}/{line.max}
                </span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <span style={{ width: `${line.max ? (line.score / line.max) * 100 : 0}%` }} />
              </div>
              <p className="muted">{line.detail}</p>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2 className="item-title">What really happened</h2>
          <p>
            Vell had been seeing Isla for months, visiting at weekends while his wife believed he was elsewhere. On
            Saturday he came to the flat, added zolpidem to her wine, and waited until the watch recorded her heart rate
            falling at 23:30 and her last steps at 23:34.
          </p>
          <p>
            At 02:46 he used her fingerprint to unlock the phone and sent the goodbye message. He wrote the note to
            “Frey” — a name she never used — searched the laptop for an overdose, and deleted the evidence folder. The
            router recorded his device leaving at 01:58 UTC; ANPR caught his Volvo on Ashgrove Road eleven minutes later.
            He told you he had been home all night.
          </p>
          <p className="muted">
            What the evidence could not prove is who administered the drug. That is why the honest finding is
            “consistent with a staged suicide”, not “murder”.
          </p>
        </section>
      </div>

      <section className="panel decisions-review">
        <h2 className="item-title">Your handling decisions</h2>
        <ul>
          {report.decisions.map((decision, index) => (
            <li key={`${decision.item}-${index}`}>
              <div className="decision-head">
                <strong>{decision.item}</strong>
                <span className={`chip ${gradeTone(decision.grade)}`}>{decision.grade ?? 'left behind'}</span>
              </div>
              <div className="muted">{decision.choice ?? 'No choice made'}</div>
              <p>{decision.debrief}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="lab-actions">
        <span className="muted">
          Case {activeCase.info.reference} · {activeCase.info.force}
        </span>
        <button className="btn primary" onClick={game.restart}>
          Start the case again
        </button>
      </div>
    </>
  )
}
