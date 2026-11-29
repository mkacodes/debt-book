import { dayRange, formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { countLabel } from '@/shared/lib/text'
import type { PersonStats } from './person-stats'

const DAY_MS = 24 * 60 * 60 * 1000

/** Сколько календарных дней прошло от `timestamp` до `now` (0 — сегодня). */
function daysAgo(timestamp: number, now: number): number {
  const today = dayRange(new Date(now)).from
  const then = dayRange(new Date(timestamp)).from
  return Math.round((today - then) / DAY_MS)
}

function dayWord(timestamp: number, now: number): string {
  const days = daysAgo(timestamp, now)
  if (days === 0) return 'сегодня'
  if (days === 1) return 'вчера'
  return formatDate(new Date(timestamp))
}

/**
 * Короткая подпись под именем в списке:
 * «сегодня взял в долг», «вчера оплатил 50 000», «3 дня без оплаты», «всё оплатил».
 */
export function personStatus(stats: PersonStats, now: number): string {
  const { debt, lastTaken, lastPayment } = stats
  if (!lastTaken && !lastPayment) return 'нет операций'
  if (debt === 0) return 'всё оплатил'
  if (debt < 0) return 'переплатил'

  const paymentIsLatest =
    lastPayment !== undefined && (!lastTaken || lastPayment.createdAt >= lastTaken.createdAt)
  if (paymentIsLatest) {
    return `${dayWord(lastPayment.createdAt, now)} оплатил ${formatAmount(lastPayment.amount)}`
  }
  if (lastTaken && daysAgo(lastTaken.createdAt, now) <= 1) {
    return `${dayWord(lastTaken.createdAt, now)} взял в долг`
  }
  const since = lastPayment?.createdAt ?? lastTaken?.createdAt ?? now
  return `${countLabel(daysAgo(since, now), ['день', 'дня', 'дней'])} без оплаты`
}
