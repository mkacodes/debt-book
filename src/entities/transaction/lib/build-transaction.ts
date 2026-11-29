import { isMoney } from '@/shared/lib/money'
import { normalizeName } from '@/shared/lib/text'
import type { Transaction } from '../model/types'

interface NewTransactionBase {
  readonly shopId: string
  readonly employeeId?: string | undefined
  readonly amount: number
}

export interface NewTakenTransaction extends NewTransactionBase {
  readonly type: 'taken'
  readonly product?: string | undefined
  readonly quantity?: string | undefined
}

export interface NewPaymentTransaction extends NewTransactionBase {
  readonly type: 'payment'
}

export type NewTransaction = NewTakenTransaction | NewPaymentTransaction

/**
 * Собирает операцию для записи: id, время, проверка суммы, чистка текста.
 * Пустые необязательные поля не сохраняем вовсе (а не как `undefined`/`''`).
 */
export function buildTransaction(
  input: NewTransaction,
  now: number,
  id: string = crypto.randomUUID(),
): Transaction {
  if (!isMoney(input.amount) || input.amount <= 0) {
    throw new RangeError(`Сумма должна быть целым положительным числом, получено ${input.amount}`)
  }
  const employee = input.employeeId ? { employeeId: input.employeeId } : {}
  const base = { id, shopId: input.shopId, amount: input.amount, createdAt: now, ...employee }

  if (input.type === 'payment') return { ...base, type: 'payment' }

  const product = normalizeName(input.product ?? '')
  const quantity = normalizeName(input.quantity ?? '')
  return {
    ...base,
    type: 'taken',
    ...(product ? { product } : {}),
    ...(quantity ? { quantity } : {}),
  }
}
