import { describe, expect, it } from 'vitest'
import { formatClock, isBritishSummerTime, parseNaive, toUtc } from './time'

describe('isBritishSummerTime', () => {
  it('is GMT just before the spring changeover', () => {
    expect(isBritishSummerTime(Date.UTC(2026, 2, 29, 0, 59))).toBe(false)
  })

  it('is BST from 01:00 UTC on the last Sunday in March', () => {
    expect(isBritishSummerTime(Date.UTC(2026, 2, 29, 1, 0))).toBe(true)
  })

  it('is BST until the last Sunday in October', () => {
    expect(isBritishSummerTime(Date.UTC(2026, 9, 25, 0, 59))).toBe(true)
    expect(isBritishSummerTime(Date.UTC(2026, 9, 25, 1, 0))).toBe(false)
  })
})

describe('parseNaive', () => {
  it('treats a zone-less timestamp as UTC', () => {
    expect(parseNaive('2026-03-28T19:05')).toBe(Date.UTC(2026, 2, 28, 19, 5))
  })
})

describe('toUtc', () => {
  it('leaves a UTC source untouched', () => {
    expect(toUtc('2026-03-29T00:31', 'UTC')).toBe(Date.UTC(2026, 2, 29, 0, 31))
  })

  it('takes an hour off a UK local summer timestamp', () => {
    expect(toUtc('2026-03-29T10:20', 'UK_LOCAL')).toBe(Date.UTC(2026, 2, 29, 9, 20))
  })

  it('does not adjust a UK local winter timestamp', () => {
    expect(toUtc('2026-01-15T10:20', 'UK_LOCAL')).toBe(Date.UTC(2026, 0, 15, 10, 20))
  })

  it('treats a time in the skipped spring hour as GMT', () => {
    expect(toUtc('2026-03-29T01:30', 'UK_LOCAL')).toBe(Date.UTC(2026, 2, 29, 1, 30))
  })
})

describe('formatClock', () => {
  it('formats an instant as UTC HH:mm', () => {
    expect(formatClock(Date.UTC(2026, 2, 29, 9, 5))).toBe('09:05')
  })
})
