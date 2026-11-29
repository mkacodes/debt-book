import { describe, expect, it } from 'vitest'
import { shopInitials } from './initials'

describe('shopInitials', () => {
  it.each([
    ['Ахмад стройматериалы', 'АС'],
    ['  мир   плитки и кафеля ', 'МП'],
    ['Фёдор', 'ФЁ'],
    ['7', '7'],
    ['', ''],
  ])('%j → %j', (name, expected) => {
    expect(shopInitials(name)).toBe(expected)
  })
})
