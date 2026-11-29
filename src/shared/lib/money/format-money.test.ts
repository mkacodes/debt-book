import { describe, expect, it } from 'vitest'
import { formatAmount, formatMoney } from './format-money'
import { parseMoney } from './parse-money'

const NBSP = ' '

describe('formatMoney', () => {
  it.each([
    [0, `0${NBSP}сум`],
    [500, `500${NBSP}сум`],
    [10_000, `10${NBSP}000${NBSP}сум`],
    [100_000, `100${NBSP}000${NBSP}сум`],
    [1_234_567, `1${NBSP}234${NBSP}567${NBSP}сум`],
  ])('%d → %j', (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected)
  })

  it.each([[-1], [1.5], [Number.NaN], [Number.POSITIVE_INFINITY], [Number.MAX_SAFE_INTEGER + 1]])(
    'отказ на %d',
    (amount) => {
      expect(() => formatMoney(amount)).toThrow(RangeError)
    },
  )

  it('отформатированную сумму можно снова распарсить (без «сум»)', () => {
    const formatted = formatMoney(1_234_567).replace(`${NBSP}сум`, '')
    expect(parseMoney(formatted)).toBe(1_234_567)
  })
})

describe('formatAmount', () => {
  it('без «сум»', () => {
    expect(formatAmount(1_250_000)).toBe(`1${NBSP}250${NBSP}000`)
  })

  it('отказ на отрицательном', () => {
    expect(() => formatAmount(-1)).toThrow(RangeError)
  })
})
