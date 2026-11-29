import { describe, expect, it } from 'vitest'
import {
  dayKey,
  dayLabel,
  dayRange,
  formatDate,
  formatLongDate,
  formatTime,
  formatWhen,
} from './date'

const at = (y: number, m: number, d: number, h = 0, min = 0) =>
  new Date(y, m - 1, d, h, min).getTime()

describe('dayRange', () => {
  it('местные сутки с полуночи до полуночи', () => {
    expect(dayRange(new Date(at(2026, 11, 29, 15, 30)))).toStrictEqual({
      from: at(2026, 11, 29),
      to: at(2026, 11, 30),
    })
  })

  it('переход через месяц и год', () => {
    expect(dayRange(new Date(at(2026, 12, 31, 23, 59))).to).toBe(at(2027, 1, 1))
  })
})

describe('dayKey / formatDate', () => {
  it('с ведущими нулями', () => {
    expect(dayKey(new Date(at(2026, 3, 5)))).toBe('2026-03-05')
    expect(formatDate(new Date(at(2026, 3, 5)))).toBe('05.03.2026')
  })
})

describe('formatWhen', () => {
  const now = at(2026, 11, 29, 20, 0)

  it('сегодня', () => {
    expect(formatWhen(at(2026, 11, 29, 9, 5), now)).toBe('сегодня, 09:05')
  })

  it('вчера', () => {
    expect(formatWhen(at(2026, 11, 28, 23, 59), now)).toBe('вчера, 23:59')
  })

  it('раньше — с датой', () => {
    expect(formatWhen(at(2026, 11, 20, 18, 0), now)).toBe('20.11.2026, 18:00')
  })
})

describe('dayLabel / formatTime / formatLongDate', () => {
  const now = at(2026, 11, 29, 20, 0)

  it('сегодня, вчера, дата', () => {
    expect(dayLabel(at(2026, 11, 29, 0, 1), now)).toBe('Сегодня')
    expect(dayLabel(at(2026, 11, 28, 12, 0), now)).toBe('Вчера')
    expect(dayLabel(at(2026, 11, 27, 12, 0), now)).toBe('27.11.2026')
  })

  it('время', () => {
    expect(formatTime(at(2026, 11, 29, 9, 5))).toBe('09:05')
  })

  it('длинная дата с заглавной буквы', () => {
    expect(formatLongDate(new Date(at(2026, 11, 29)))).toBe('Воскресенье, 29 ноября')
  })
})
