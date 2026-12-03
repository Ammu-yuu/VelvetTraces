import type { GameState } from './engine'
import type { CaseModule } from './types'

export interface Objective {
  text: string
  done: boolean
}

/** What the player should be working towards in the current chapter. */
export function objectives(kase: CaseModule, s: GameState): Objective[] {
  switch (s.chapter) {
    case 1:
      return [
        { text: 'Read the briefing messages', done: true },
        { text: 'Decide how to treat the death', done: s.unexplained },
        { text: 'Travel to the scene', done: false },
      ]
    case 2: {
      const items = kase.areas.flatMap((a) => a.items)
      const handled = items.filter((i) => s.decisions[i.id]).length
      return [
        { text: 'Deal with the phone', done: Boolean(s.decisions.phone) },
        { text: 'Deal with the laptop', done: Boolean(s.decisions.laptop) },
        { text: `Check every room (${handled} of ${items.length} items handled)`, done: handled === items.length },
        { text: 'Leave the scene when you are done', done: false },
      ]
    }
    case 3:
      return [
        ...kase.people.map((p) => ({
          text: `Speak to ${p.name}`,
          done: (s.asked[p.id]?.length ?? 0) >= kase.questionsEach,
        })),
        { text: 'Update DS Khatri', done: false },
      ]
    default:
      return [{ text: 'This chapter is still being built', done: false }]
  }
}
