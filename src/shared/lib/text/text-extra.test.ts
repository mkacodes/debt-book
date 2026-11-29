import { describe, expect, it } from 'vitest'
import { badgeText, initials } from './initials'
import { countLabel, plural } from './plural'

describe('plural / countLabel', () => {
  it.each([
    [1, 'магазин'],
    [2, 'магазина'],
    [4, 'магазина'],
    [5, 'магазинов'],
    [11, 'магазинов'],
    [12, 'магазинов'],
    [21, 'магазин'],
    [22, 'магазина'],
    [0, 'магазинов'],
  ])('%d → %s', (n, expected) => {
    expect(plural(n, ['магазин', 'магазина', 'магазинов'])).toBe(expected)
  })

  it('число и слово', () => {
    expect(countLabel(3, ['должник', 'должника', 'должников'])).toBe('3 должника')
  })
})

describe('initials / badgeText', () => {
  it.each([
    ['Ахмад ака', 'АА'],
    ['Бобур', 'БО'],
    ['  дильшод ', 'ДИ'],
    ['', ''],
  ])('initials(%j) → %j', (name, expected) => {
    expect(initials(name)).toBe(expected)
  })

  it.each([
    ['Магазин №14', '14'],
    ['Павильон 3', '3'],
    ['Блок 12345', '123'],
    ['Мир плитки', 'МП'],
  ])('badgeText(%j) → %j', (name, expected) => {
    expect(badgeText(name)).toBe(expected)
  })
})
