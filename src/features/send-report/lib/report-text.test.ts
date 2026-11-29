import { describe, expect, it } from 'vitest'
import type { DailyReport } from './build-report'
import { isReminderDue, reportCaption } from './report-text'

const NBSP = '\u00a0'
const report = (debt: number): DailyReport => ({
  pavilions: [],
  total: { takenToday: 200_000, paidToday: 50_000, debt },
})

describe('reportCaption', () => {
  it('итоги дня и общий долг', () => {
    expect(reportCaption(report(1_500_000), '29.11.2026').replaceAll(NBSP, ' ')).toBe(
      [
        'Отчёт за 29.11.2026',
        'Дали в долг сегодня: 200 000 сум',
        'Оплачено сегодня: 50 000 сум',
        'Общий долг: 1 500 000 сум',
      ].join('\n'),
    )
  })

  it('переплата без минуса', () => {
    expect(reportCaption(report(-5_000), 'x').replaceAll(NBSP, ' ')).toContain(
      'Общая переплата: 5 000 сум',
    )
    expect(reportCaption(report(0), 'x')).toContain('Долгов нет')
  })
})

describe('isReminderDue', () => {
  const at = (h: number) => new Date(2026, 10, 29, h, 0)
  it('до 19:00 — нет', () => {
    expect(isReminderDue(at(18), null, '2026-11-29')).toBe(false)
  })
  it('после 19:00 и не отправлен — да', () => {
    expect(isReminderDue(at(19), '2026-11-28', '2026-11-29')).toBe(true)
  })
  it('уже отправлен сегодня — нет', () => {
    expect(isReminderDue(at(21), '2026-11-29', '2026-11-29')).toBe(false)
  })
})
