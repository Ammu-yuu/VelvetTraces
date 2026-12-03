import { describe, expect, it } from 'vitest'
import { case002 as kase } from './case/case002'
import { breakthroughResult, breakthroughSupported, debrief } from './debrief'
import { newGame, reduce, type Action, type GameState } from './engine'

const run = (state: GameState, action: Action) => reduce(kase, state, action)

function atScene(): GameState {
  const briefed = run(newGame(kase), { type: 'answerBriefing', unexplained: true })
  return run(briefed, { type: 'travelToScene' })
}

function withRouterExamined(s: GameState): GameState {
  return {
    ...s,
    collected: [...s.collected, 'RK/4'],
    status: { ...s.status, 'RK/4': 'examined' },
  }
}

describe('breakthrough support', () => {
  it('needs the supporting exhibit to be examined', () => {
    const scene = atScene()
    expect(breakthroughSupported(kase, { ...scene, breakthrough: 'vell' })).toBe(false)
    const examined = withRouterExamined(scene)
    expect(breakthroughSupported(kase, { ...examined, breakthrough: 'vell' })).toBe(true)
  })

  it('is unsupported when the scene destroyed the supporting evidence', () => {
    const examined = withRouterExamined(atScene())
    const lost = { ...examined, flags: { ...examined.flags, routerLogLost: true } }
    expect(breakthroughSupported(kase, lost)).toBe(false)
  })

  it('separates a wrong answer from an unsupported right answer', () => {
    const examined = withRouterExamined(atScene())
    expect(breakthroughResult(kase, { ...examined, breakthrough: 'rhys' })).toBe('wrong')
    expect(breakthroughResult(kase, { ...examined, breakthrough: 'vell' })).toBe('correct')
    expect(
      breakthroughResult(kase, {
        ...examined,
        breakthrough: 'vell',
        flags: { ...examined.flags, routerLogLost: true },
      }),
    ).toBe('correctUnsupported')
    expect(breakthroughResult(kase, { ...examined, breakthrough: null })).toBe('none')
  })
})

describe('debrief scoring', () => {
  it('grades a scene decision and leaves unhandled items behind', () => {
    const s = run(atScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    const report = debrief(kase, s)
    expect(report.decisions.find((d) => d.item.includes('Phone'))?.grade).toBe('good')
    expect(report.decisions.some((d) => d.grade === null)).toBe(true)
    expect(report.score).toBeGreaterThan(0)
    expect(report.decisions).toHaveLength(kase.areas.flatMap((a) => a.items).length)
  })

  it('credits an appropriate finding over an overstated one', () => {
    const s = atScene()
    const appropriate = debrief(kase, { ...s, wording: 'staged' })
    const tooStrong = debrief(kase, { ...s, wording: 'murder' })
    const reportLine = (d: typeof appropriate) => d.lines.find((l) => l.title === 'Report')!
    expect(reportLine(appropriate).score).toBeGreaterThan(reportLine(tooStrong).score)
  })

  it('rewards applicable limitations and ignores irrelevant ones', () => {
    const s = atScene()
    const none = debrief(kase, { ...s, wording: 'staged' })
    const timeZones = debrief(kase, { ...s, wording: 'staged', limitations: ['timeZones'] })
    const cctv = debrief(kase, { ...s, wording: 'staged', limitations: ['cctv'] })
    expect(timeZones.score).toBeGreaterThan(none.score)
    expect(cctv.score).toBe(none.score)
  })

  it('reports a rating for a partial playthrough', () => {
    const report = debrief(kase, atScene())
    expect(report.max).toBeGreaterThan(0)
    expect(['Poor', 'Weak', 'Competent', 'Strong', 'Exemplary']).toContain(report.rating)
  })

  it('makes the wrong line of enquiry the outcome, not the score', () => {
    const wrong = debrief(kase, { ...atScene(), breakthrough: 'rhys', wording: 'staged' })
    expect(wrong.outcome).toContain('wrong man')
    const unsupported = debrief(kase, { ...atScene(), breakthrough: 'vell', wording: 'staged' })
    expect(unsupported.outcome).toContain('evidence that puts him in the flat is missing')
  })
})
