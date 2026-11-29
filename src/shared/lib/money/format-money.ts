import { isMoney } from './is-money'

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

// Неразрывный пробел перед «сум», чтобы на узком экране «сум» не уезжал на новую строку.
const CURRENCY_SUFFIX = '\u00a0сум'

/** 100000 → «100 000» (разряды — неразрывный пробел). Для крупных цифр, где «сум» стоит отдельно. */
export function formatAmount(amount: number): string {
  if (!isMoney(amount)) {
    throw new RangeError(`formatMoney: ожидается целое неотрицательное число, получено ${amount}`)
  }
  return numberFormat.format(amount)
}

/**
 * 100000 → «100 000 сум» (разряды — неразрывный пробел, как отдаёт Intl для ru-RU).
 * Знак не форматируем: долг/переплату UI показывает словами через `debtStatus`.
 */
export function formatMoney(amount: number): string {
  return formatAmount(amount) + CURRENCY_SUFFIX
}
