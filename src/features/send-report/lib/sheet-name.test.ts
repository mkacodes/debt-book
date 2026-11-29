import { describe, expect, it } from 'vitest'
import { toSheetName } from './sheet-name'

describe('toSheetName', () => {
  it('убирает запрещённые символы', () => {
    expect(toSheetName('А/Б: [1]*?', new Set())).toBe('А Б 1')
  })

  it('обрезает до 31 символа', () => {
    expect(toSheetName('x'.repeat(40), new Set())).toHaveLength(31)
  })

  it('пустое имя — «Павильон»', () => {
    expect(toSheetName(' // ', new Set())).toBe('Павильон')
  })

  it('повторы без учёта регистра получают номер, длина не растёт', () => {
    const used = new Set<string>()
    expect(toSheetName('Павильон 1', used)).toBe('Павильон 1')
    expect(toSheetName('павильон 1', used)).toBe('павильон 1 (2)')
    expect(toSheetName('Павильон 1', used)).toBe('Павильон 1 (3)')
    const long = 'y'.repeat(31)
    toSheetName(long, used)
    expect(toSheetName(long, used)).toHaveLength(31)
  })
})
