import { describe, expect, it } from 'vitest'
import { isMoney } from './is-money'

describe('isMoney', () => {
  it.each([[0], [1], [100_000], [Number.MAX_SAFE_INTEGER]])('%d — сумма', (value) => {
    expect(isMoney(value)).toBe(true)
  })

  it.each([[-1], [0.5], [Number.NaN], [Number.POSITIVE_INFINITY], [Number.MAX_SAFE_INTEGER + 1]])(
    '%d — не сумма',
    (value) => {
      expect(isMoney(value)).toBe(false)
    },
  )
})
