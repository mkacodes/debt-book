import { describe, expect, it } from 'vitest'
import type { Transaction } from '../model/types'
import { buildPersonStats, findLastActive, statsOf, totalsFor } from './person-stats'

const log: Transaction[] = [
  { id: '1', personId: 'a', type: 'taken', amount: 100, createdAt: 1 },
  { id: '2', personId: 'a', type: 'payment', amount: 30, createdAt: 2 },
  { id: '3', personId: 'a', type: 'taken', amount: 50, createdAt: 3, cancelledAt: 4 },
  { id: '4', personId: 'b', type: 'taken', amount: 20, createdAt: 5 },
  { id: '5', personId: 'b', type: 'payment', amount: 50, createdAt: 6 },
  { id: '6', personId: 'c', type: 'taken', amount: 10, createdAt: 7 },
  { id: '7', personId: 'c', type: 'payment', amount: 10, createdAt: 8 },
]

describe('buildPersonStats', () => {
  const stats = buildPersonStats(log)

  it('долг и последние операции без отменённых', () => {
    expect(statsOf(stats, 'a').debt).toBe(70)
    expect(statsOf(stats, 'a').lastTaken?.id).toBe('1')
    expect(statsOf(stats, 'a').lastPayment?.id).toBe('2')
    expect(statsOf(stats, 'b').debt).toBe(-30)
    expect(statsOf(stats, 'nobody')).toStrictEqual({ debt: 0 })
  })

  it('итоги группы: переплата вычитается, должники — только с долгом > 0', () => {
    expect(totalsFor(['a', 'b', 'c', 'nobody'], stats)).toStrictEqual({
      debt: 40,
      debtors: 1,
      people: 4,
    })
  })
})

describe('findLastActive', () => {
  it('пропускает отменённые и чужие', () => {
    expect(findLastActive(log, 'a')?.id).toBe('2')
    expect(findLastActive(log, 'nobody')).toBeUndefined()
  })
})
