import { describe, expect, it } from 'vitest'
import { debtText } from './debt-text'

const plain = (s: string) => s.replaceAll(' ', ' ')

describe('debtText', () => {
  it.each([
    [1_250_000, 'долг 1 250 000 сум'],
    [-20_000, 'переплата 20 000 сум'],
    [0, 'долга нет'],
  ])('%d → %s', (debt, expected) => {
    expect(plain(debtText(debt))).toBe(expected)
  })
})
