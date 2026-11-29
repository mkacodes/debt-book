import { isMoney } from '@/shared/lib/money'
import type { Transaction } from '../model/types'

/**
 * Текущий долг магазина: sum(taken) − sum(payment) без отменённых операций.
 * Принимает операции ОДНОГО магазина. Отрицательный результат — переплата.
 *
 * На битых данных (дробная/отрицательная сумма, неизвестный тип) бросает ошибку:
 * лучше упасть, чем молча показать неверный долг.
 */
export function calcDebt(transactions: readonly Transaction[]): number {
  let debt = 0

  for (const transaction of transactions) {
    if (!isMoney(transaction.amount)) {
      throw new RangeError(
        `calcDebt: некорректная сумма ${transaction.amount} в операции ${transaction.id}`,
      )
    }
    if (transaction.cancelledAt !== undefined) continue

    switch (transaction.type) {
      case 'taken':
        debt += transaction.amount
        break
      case 'payment':
        debt -= transaction.amount
        break
      default:
        throwUnknownType(transaction)
    }
  }

  if (!Number.isSafeInteger(debt)) {
    throw new RangeError('calcDebt: долг вышел за пределы безопасных целых чисел')
  }
  return debt
}

export type DebtStatus =
  | { readonly kind: 'debt'; readonly amount: number }
  | { readonly kind: 'overpaid'; readonly amount: number }
  | { readonly kind: 'settled' }

/**
 * Переводит число долга в то, что показывает UI: «Долг N», «Переплата N» или «Долга нет».
 * `amount` всегда положительный — минус пользователь не видит (правило 5).
 */
export function debtStatus(debt: number): DebtStatus {
  if (!Number.isSafeInteger(debt)) {
    throw new RangeError(`debtStatus: ожидается целое число, получено ${debt}`)
  }
  if (debt > 0) return { kind: 'debt', amount: debt }
  if (debt < 0) return { kind: 'overpaid', amount: -debt }
  return { kind: 'settled' }
}

function throwUnknownType(transaction: never): never {
  const { id, type } = transaction as { id: unknown; type: unknown }
  throw new TypeError(`calcDebt: неизвестный тип операции ${String(type)} в ${String(id)}`)
}
