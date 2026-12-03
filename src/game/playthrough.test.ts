import { describe, expect, it } from 'vitest'
import { case002 as kase } from './case/case002'
import { debrief } from './debrief'
import { newGame, reduce, type Action, type GameState } from './engine'

const run = (state: GameState, action: Action) => reduce(kase, state, action)

const goodChoices: [string, string][] = [
  ['phone', 'faraday'],
  ['watch', 'leaveOn'],
  ['note', 'bag'],
  ['glasses', 'all'],
  ['pills', 'seize'],
  ['laptop', 'live'],
  ['notepad', 'esda'],
  ['journal', 'seize'],
  ['router', 'export'],
]

function playScene(start: GameState): GameState {
  let s = start
  for (const [itemId, choiceId] of goodChoices) s = run(s, { type: 'decide', itemId, choiceId })
  return run(s, { type: 'leaveScene' })
}

/** Three questions each, in an order that satisfies every prerequisite. */
function askEveryone(start: GameState): GameState {
  let s = start
  for (const questionId of ['name', 'worries', 'partner']) {
    s = run(s, { type: 'ask', personId: 'freya', questionId })
  }
  for (const questionId of ['friday', 'last', 'mood']) {
    s = run(s, { type: 'ask', personId: 'kofi', questionId })
  }
  for (const questionId of ['saturday', 'concerns', 'relationship']) {
    s = run(s, { type: 'ask', personId: 'vell', questionId })
  }
  for (const questionId of ['saturday', 'texts', 'new']) {
    s = run(s, { type: 'ask', personId: 'rhys', questionId })
  }
  return s
}

describe('full reviewed playthrough', () => {
  it('reaches the report ending with every point earned', () => {
    let s = run(newGame(kase), { type: 'answerBriefing', unexplained: true })
    s = run(s, { type: 'travelToScene' })
    s = playScene(s)
    expect(s.chapter).toBe(3)
    expect(s.asked).toEqual({})

    s = askEveryone(s)
    for (const person of kase.people) expect(s.asked[person.id]).toHaveLength(kase.questionsEach)

    s = run(s, { type: 'finishAccounts' })
    expect(s.chapter).toBe(4)
    expect(s.collected).toEqual(expect.arrayContaining(kase.lab.keyExhibits))

    for (const id of kase.lab.keyExhibits) s = run(s, { type: 'examine', id })
    expect(kase.lab.keyExhibits.every((id) => s.status[id] === 'examined')).toBe(true)

    s = run(s, { type: 'fileLab' })
    expect(s.chapter).toBe(5)

    s = run(s, { type: 'chooseBreakthrough', optionId: kase.breakthrough.correct })
    s = run(s, { type: 'continueToInterview' })
    expect(s.chapter).toBe(6)

    for (const option of kase.interview.options.filter((o) => o.sound)) {
      s = run(s, { type: 'toggleDisclosure', optionId: option.id })
    }
    s = run(s, { type: 'beginInterview' })
    s = run(s, { type: 'continueToReport' })
    expect(s.chapter).toBe(7)

    for (const source of kase.sources) {
      s = run(s, { type: 'setZone', source: source.id, zone: source.trueZone })
    }
    s = run(s, { type: 'lockTimeline' })
    s = run(s, { type: 'setWording', wordingId: 'staged' })
    for (const limitation of kase.report.limitations) {
      if (limitation.shouldAcknowledge && (!limitation.whenFlag || s.flags[limitation.whenFlag])) {
        s = run(s, { type: 'toggleLimitation', limitationId: limitation.id })
      }
    }
    s = run(s, { type: 'fileReport' })

    expect(s.ending).toBe('reportFiled')
    const report = debrief(kase, s)
    expect(report.score).toBe(report.max)
    expect(report.rating).toBe('Exemplary')
    expect(report.decisions.every((decision) => decision.grade === 'good')).toBe(true)
  })
})
