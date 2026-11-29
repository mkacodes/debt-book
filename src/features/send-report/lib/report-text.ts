import { debtStatus } from '@/entities/transaction'
import { formatMoney } from '@/shared/lib/money'
import type { DailyReport } from './build-report'

export const REMINDER_HOUR = 19

/** Подпись к сообщению в Telegram — главное видно без открытия Excel. */
export function reportCaption(report: DailyReport, dateLabel: string): string {
  const { takenToday, paidToday, debt } = report.total
  const status = debtStatus(debt)
  const debtLine =
    status.kind === 'debt'
      ? `Общий долг: ${formatMoney(status.amount)}`
      : status.kind === 'overpaid'
        ? `Общая переплата: ${formatMoney(status.amount)}`
        : 'Долгов нет'
  return [
    `Отчёт за ${dateLabel}`,
    `Дали в долг сегодня: ${formatMoney(takenToday)}`,
    `Оплачено сегодня: ${formatMoney(paidToday)}`,
    debtLine,
  ].join('\n')
}

/** Пора напомнить: уже 19:00 или позже, а отчёт за сегодня ещё не отправлен. */
export function isReminderDue(now: Date, lastSentDay: string | null, today: string): boolean {
  return now.getHours() >= REMINDER_HOUR && lastSentDay !== today
}
