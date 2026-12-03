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
    case 4: {
      const examined = kase.lab.keyExhibits.filter(
        (id) => s.status[id] === 'examined' || s.status[id] === 'flagged',
      ).length
      return [
        {
          text: `Examine the key exhibits (${examined} of ${kase.lab.keyExhibits.length})`,
          done: examined === kase.lab.keyExhibits.length,
        },
        { text: 'Take stock before the breakthrough', done: false },
      ]
    }
    case 5:
      return [
        { text: 'Commit to a line of enquiry', done: Boolean(s.breakthrough) },
        { text: 'Take the line to interview', done: false },
      ]
    case 6:
      return [
        { text: 'Decide what to disclose', done: s.disclosures.length > 0 },
        { text: 'Interview Professor Vell', done: s.interviewComplete },
        { text: 'Write up the interview', done: false },
      ]
    case 7:
      return [
        { text: 'Lock the timeline', done: s.timelineLocked },
        { text: 'Choose the finding for the report', done: Boolean(s.wording) },
        { text: 'Record the limitations', done: s.limitations.length > 0 },
        { text: 'File the report', done: false },
      ]
    default:
      return [{ text: 'This chapter is still being built', done: false }]
  }
}
