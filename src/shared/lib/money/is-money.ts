/**
 * Сумма в сумах (UZS): целое неотрицательное число в безопасном диапазоне.
 * Без float и копеек — см. правило 2 в CLAUDE.md.
 */
export function isMoney(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0
}
