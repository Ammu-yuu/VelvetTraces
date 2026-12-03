import { describe, expect, it } from 'vitest'
import { case002 as kase } from './index'

const allItems = kase.areas.flatMap((a) => a.items)
const exhibitIds = new Set(kase.exhibits.map((e) => e.id))
const leadIds = new Set(Object.keys(kase.leads))
const sourceIds = new Set(kase.sources.map((s) => s.id))

/** Message ids the engine delivers by name; every case must define them. */
const ENGINE_MESSAGES = [
  'acceptUnexplained',
  'arrival',
  'wiped',
  'wipeBlocked',
  'wipedAfterLeaving',
  'leftScene',
  'accountsDone',
  'laptopLocked',
]

function unique(values: string[]): boolean {
  return new Set(values).size === values.length
}

describe('case 002 content', () => {
  it('has a seven-chapter structure', () => {
    expect(kase.chapters.map((c) => c.id)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('has unique ids within each collection', () => {
    expect(unique(kase.areas.map((a) => a.id))).toBe(true)
    expect(unique(allItems.map((i) => i.id))).toBe(true)
    expect(unique(kase.people.map((p) => p.id))).toBe(true)
    expect(unique(kase.exhibits.map((e) => e.id))).toBe(true)
    expect(unique(kase.timelineEvents.map((e) => e.id))).toBe(true)
    for (const item of allItems) expect(unique(item.choices.map((c) => c.id)), item.id).toBe(true)
    for (const person of kase.people) expect(unique(person.questions.map((q) => q.id)), person.id).toBe(true)
  })

  it('only collects real exhibits', () => {
    for (const item of allItems) {
      for (const choice of item.choices) {
        if (choice.collects) expect(exhibitIds.has(choice.collects), `${item.id}/${choice.id}`).toBe(true)
      }
    }
  })

  it('points every source exhibit at a real exhibit', () => {
    for (const source of kase.sources) {
      if (source.exhibitId) expect(exhibitIds.has(source.exhibitId), source.id).toBe(true)
    }
  })

  it('defines every message the engine delivers', () => {
    for (const id of [...kase.openingMessages, ...ENGINE_MESSAGES]) {
      expect(kase.messages[id], id).toBeDefined()
    }
  })

  it('points every lead requirement and reward at a real lead', () => {
    for (const person of kase.people) {
      for (const question of person.questions) {
        if (question.requires) expect(leadIds.has(question.requires), question.id).toBe(true)
        if (question.gives) expect(leadIds.has(question.gives), question.id).toBe(true)
      }
    }
  })

  it('places every timeline event on a known source with a parseable time', () => {
    for (const event of kase.timelineEvents) {
      expect(sourceIds.has(event.source), event.id).toBe(true)
      expect(Number.isNaN(Date.parse(`${event.shown}Z`)), event.id).toBe(false)
    }
  })

  it('gives every choice a result, a grade and a debrief', () => {
    for (const item of allItems) {
      for (const choice of item.choices) {
        const label = `${item.id}/${choice.id}`
        expect(choice.result.length, label).toBeGreaterThan(0)
        expect(choice.debrief.length, label).toBeGreaterThan(0)
        expect(['good', 'poor', 'bad'], label).toContain(choice.grade)
      }
    }
  })
})
