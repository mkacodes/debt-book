import { isMoney } from './is-money'

const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

// Неразрывный пробел перед «сум», чтобы на узком экране «сум» не уезжал на новую строку.
const CURRENCY_SUFFIX = ' сум'

/**
 * 100000 → «100 000 сум» (разряды — неразрывный пробел, как отдаёт Intl для ru-RU).
 * Знак не форматируем: долг/переплату UI показывает словами через `debtStatus`.
 */
export function formatMoney(amount: number): string {
  if (!isMoney(amount)) {
    throw new RangeError(`formatMoney: ожидается целое неотрицательное число, получено ${amount}`)
  }
  return numberFormat.format(amount) + CURRENCY_SUFFIX
}
