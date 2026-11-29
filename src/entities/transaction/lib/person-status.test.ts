import { describe, expect, it } from 'vitest'
import type { Transaction } from '../model/types'
import { personStatus } from './person-status'

const at = (d: number, h = 12) => new Date(2026, 10, d, h).getTime()
const now = at(29, 18)
const tx = (type: 'taken' | 'payment', amount: number, createdAt: number): Transaction => ({
  id: `${type}-${createdAt}`,
  personId: 'p',
  type,
  amount,
  createdAt,
})

describe('personStatus', () => {
  it('нет операций / всё оплатил / переплатил', () => {
    expect(personStatus({ debt: 0 }, now)).toBe('нет операций')
    expect(personStatus({ debt: 0, lastTaken: tx('taken', 1, at(20)) }, now)).toBe('всё оплатил')
    expect(personStatus({ debt: -5, lastPayment: tx('payment', 5, at(20)) }, now)).toBe(
      'переплатил',
    )
  })

  it('последняя — оплата', () => {
    const s = personStatus(
      {
        debt: 100,
        lastTaken: tx('taken', 150, at(20)),
        lastPayment: tx('payment', 50_000, at(28)),
      },
      now,
    )
    expect(s.replaceAll(' ', ' ')).toBe('вчера оплатил 50 000')
  })

  it('последний — долг сегодня или вчера', () => {
    expect(personStatus({ debt: 100, lastTaken: tx('taken', 100, at(29, 9)) }, now)).toBe(
      'сегодня взял в долг',
    )
    expect(personStatus({ debt: 100, lastTaken: tx('taken', 100, at(28)) }, now)).toBe(
      'вчера взял в долг',
    )
  })

  it('давно без оплаты — дни с последней оплаты', () => {
    expect(
      personStatus(
        { debt: 100, lastTaken: tx('taken', 100, at(27)), lastPayment: tx('payment', 1, at(26)) },
        now,
      ),
    ).toBe('3 дня без оплаты')
    expect(personStatus({ debt: 100, lastTaken: tx('taken', 100, at(24)) }, now)).toBe(
      '5 дней без оплаты',
    )
  })
})
