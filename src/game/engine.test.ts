import { describe, expect, it } from 'vitest'
import { case002 as kase } from './case/case002'
import { hydrate, newGame, reduce, type Action, type GameOptions, type GameState } from './engine'

const run = (state: GameState, action: Action, opts?: GameOptions) => reduce(kase, state, action, opts)

function toScene(): GameState {
  const briefed = run(newGame(kase), { type: 'answerBriefing', unexplained: true })
  return run(briefed, { type: 'travelToScene' })
}

function toInterviews(): GameState {
  return run(toScene(), { type: 'leaveScene' })
}

describe('newGame', () => {
  it('opens on chapter 1 with the briefing messages', () => {
    const s = newGame(kase)
    expect(s.chapter).toBe(1)
    expect(s.clock).toBe(kase.times.callOut)
    expect(s.inbox.map((m) => m.id)).toEqual(kase.openingMessages)
    expect(Object.keys(s.status)).toHaveLength(kase.exhibits.length)
    expect(Object.values(s.status).every((v) => v === 'unexamined')).toBe(true)
  })
})

describe('briefing', () => {
  it('closes the case if the player accepts suicide', () => {
    expect(run(newGame(kase), { type: 'answerBriefing', unexplained: false }).ending).toBe('closedAsSuicide')
  })

  it('accepts the case and adds the follow-up message', () => {
    const s = run(newGame(kase), { type: 'answerBriefing', unexplained: true })
    expect(s.unexplained).toBe(true)
    expect(s.inbox.some((m) => m.id === 'acceptUnexplained')).toBe(true)
  })
})

describe('scene', () => {
  it('arrives at the scene with the clock set', () => {
    const s = run(run(newGame(kase), { type: 'answerBriefing', unexplained: true }), { type: 'travelToScene' })
    expect(s.chapter).toBe(2)
    expect(s.clock).toBe(kase.times.arriveAt)
    expect(s.inbox.some((m) => m.id === 'arrival')).toBe(true)
  })

  it('records a choice, its exhibit and its flag, and spends time', () => {
    const s = run(toScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    expect(s.decisions.phone).toBe('faraday')
    expect(s.collected).toContain('RK/1')
    expect(s.flags.phoneIsolated).toBe(true)
    expect(s.clock).toBe(kase.times.arriveAt + 3 * 60_000)
  })

  it('does not allow a second choice for the same item', () => {
    const first = run(toScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    const second = run(first, { type: 'decide', itemId: 'phone', choiceId: 'leave' })
    expect(second.decisions.phone).toBe('faraday')
    expect(second.collected).toEqual(['RK/1'])
  })

  it('remote-wipes a phone left online when the clock passes the wipe time', () => {
    const laptop = run(toScene(), { type: 'decide', itemId: 'laptop', choiceId: 'live' })
    expect(laptop.clock).toBeGreaterThan(kase.times.wipeAt)
    expect(laptop.flags.phoneWiped).toBe(true)
    expect(laptop.inbox.some((m) => m.id === 'wiped')).toBe(true)
  })

  it('blocks the wipe when the phone is isolated first', () => {
    const phone = run(toScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    const laptop = run(phone, { type: 'decide', itemId: 'laptop', choiceId: 'live' })
    expect(laptop.clock).toBeGreaterThan(kase.times.wipeAt)
    expect(laptop.flags.phoneWiped).toBeFalsy()
    expect(laptop.inbox.some((m) => m.id === 'wiped')).toBe(false)
  })

  it('waits for the wipe when the player leaves early', () => {
    const s = run(toScene(), { type: 'leaveScene' })
    expect(s.chapter).toBe(3)
    expect(s.clock).toBe(kase.times.wipeAt)
    expect(s.flags.phoneWiped).toBe(true)
    expect(s.inbox.some((m) => m.id === 'wipedAfterLeaving')).toBe(true)
    expect(s.inbox.some((m) => m.id === 'wiped')).toBe(false)
  })

  it('reports a blocked wipe when leaving with the phone isolated', () => {
    const phone = run(toScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    const s = run(phone, { type: 'leaveScene' })
    expect(s.flags.phoneWiped).toBeFalsy()
    expect(s.inbox.some((m) => m.id === 'wipeBlocked')).toBe(true)
  })
})

describe('interviews', () => {
  it('gates a question until its prerequisite lead is known', () => {
    const s = run(toInterviews(), { type: 'ask', personId: 'kofi', questionId: 'secret' })
    expect(s.asked.kofi ?? []).toHaveLength(0)
  })

  it('grants the lead a question gives and charges for the first question', () => {
    const s = toInterviews()
    const asked = run(s, { type: 'ask', personId: 'kofi', questionId: 'friday' })
    const kofi = kase.people.find((p) => p.id === 'kofi')!
    expect(asked.leads).toContain('fraud')
    expect(asked.clock).toBe(s.clock + kofi.minutes * 60_000)
  })

  it('stops after the allowed number of questions', () => {
    let s = toInterviews()
    for (const questionId of ['friday', 'last', 'mood']) s = run(s, { type: 'ask', personId: 'kofi', questionId })
    expect(s.asked.kofi).toHaveLength(kase.questionsEach)
    expect(run(s, { type: 'ask', personId: 'kofi', questionId: 'lab' })).toBe(s)
  })
})

describe('lab', () => {
  it('refuses to examine an exhibit that was not seized', () => {
    const s = run(toScene(), { type: 'examine', id: 'RK/1' })
    expect(s.status['RK/1']).toBe('unexamined')
  })

  it('examines a seized exhibit and spends its examination time', () => {
    const seized = { ...toScene(), collected: ['RK/1'] }
    const exhibit = kase.exhibits.find((e) => e.id === 'RK/1')!
    const s = run(seized, { type: 'examine', id: 'RK/1' })
    expect(s.status['RK/1']).toBe('examined')
    expect(s.clock).toBe(seized.clock + exhibit.examineMinutes * 60_000)
  })

  it('allows any exhibit in development mode', () => {
    const s = run(toScene(), { type: 'examine', id: 'RK/1' }, { devMode: true })
    expect(s.status['RK/1']).toBe('examined')
  })

  it('toggles a flag only after examination', () => {
    const seized = { ...toScene(), collected: ['RK/1'] }
    const examined = run(seized, { type: 'examine', id: 'RK/1' })
    const flagged = run(examined, { type: 'toggleFlag', id: 'RK/1' })
    expect(flagged.status['RK/1']).toBe('flagged')
    expect(run(flagged, { type: 'toggleFlag', id: 'RK/1' }).status['RK/1']).toBe('examined')
    expect(run(seized, { type: 'toggleFlag', id: 'RK/1' }).status['RK/1']).toBe('unexamined')
  })
})

describe('timeline', () => {
  it('records zones and freezes them once locked', () => {
    const zoned = run(toScene(), { type: 'setZone', source: 'phone', zone: 'UTC' })
    expect(zoned.zones.phone).toBe('UTC')
    const locked = run(zoned, { type: 'lockTimeline' })
    expect(locked.timelineLocked).toBe(true)
    expect(run(locked, { type: 'setZone', source: 'phone', zone: 'UK_LOCAL' }).zones.phone).toBe('UTC')
  })
})

describe('hydrate', () => {
  it('repairs a corrupt or out-of-date save', () => {
    const fresh = newGame(kase)
    const s = hydrate(kase, {
      chapter: 99,
      area: 'moon',
      collected: 'not-an-array',
      status: null,
      zones: { phone: 'MARS' },
    })
    expect(s.chapter).toBe(fresh.chapter)
    expect(s.area).toBe(fresh.area)
    expect(s.collected).toEqual([])
    expect(s.zones.phone).toBeUndefined()
    expect(Object.keys(s.status)).toHaveLength(kase.exhibits.length)
  })

  it('keeps valid saved state', () => {
    const saved = { ...newGame(kase), chapter: 4, area: 'study', collected: ['RK/1'], zones: { phone: 'UTC' } }
    const s = hydrate(kase, saved)
    expect(s.chapter).toBe(4)
    expect(s.area).toBe('study')
    expect(s.collected).toEqual(['RK/1'])
    expect(s.zones.phone).toBe('UTC')
  })
})

describe('restart', () => {
  it('returns to a fresh game', () => {
    const played = run(toScene(), { type: 'decide', itemId: 'phone', choiceId: 'faraday' })
    expect(run(played, { type: 'restart' })).toEqual(newGame(kase))
  })
})
