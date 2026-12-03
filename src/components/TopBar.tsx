import { activeCase } from '../game/case'
import { formatUkLocal } from '../game/time'
import type { Game } from '../game/useGame'

export function TopBar({ game }: { game: Game }) {
  const { clock, chapter } = game.state
  const current = activeCase.chapters.find((c) => c.id === chapter) ?? activeCase.chapters[0]

  return (
    <header className="topbar">
      <div className="brand">
        <img src="/favicon.svg" width={28} height={28} alt="" />
        Velvet Traces
      </div>
      <span className="case-name">
        Case {activeCase.info.number} · {activeCase.info.title}
      </span>
      <span className="spacer" />
      <span className="muted">
        Chapter {chapter} · {current.title}
      </span>
      <span className="clock">{formatUkLocal(clock)}</span>
    </header>
  )
}
