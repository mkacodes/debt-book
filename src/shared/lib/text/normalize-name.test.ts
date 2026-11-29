import { describe, expect, it } from 'vitest'
import { normalizeName, requireName, searchKey } from './normalize-name'

describe('normalizeName', () => {
  it('схлопывает и обрезает пробелы', () => {
    expect(normalizeName('  Магазин   Ахмад \n')).toBe('Магазин Ахмад')
  })
})

describe('requireName', () => {
  it('возвращает нормализованное имя', () => {
    expect(requireName(' Рис ', 'Товар')).toBe('Рис')
  })

  it('пустое имя — ошибка', () => {
    expect(() => requireName('   ', 'Магазин')).toThrow('Магазин')
  })
})

describe('searchKey', () => {
  it('без регистра и ё', () => {
    expect(searchKey('  ЁЛКА Тёма ')).toBe('елка тема')
  })
})
