export type TransactionType = 'taken' | 'payment'

/**
 * Общие поля операции. Операции — append-only лог: после создания
 * меняется только `cancelledAt` (отмена вместо удаления).
 */
interface TransactionBase {
  /** `crypto.randomUUID()` */
  readonly id: string
  /** Чей это долг / чья оплата. */
  readonly personId: string
  /** Целое число сумов (UZS), > 0. */
  readonly amount: number
  /** Timestamp в мс. */
  readonly createdAt: number
  /** Timestamp отмены в мс. Есть — операция не участвует в расчёте долга. */
  readonly cancelledAt?: number
  /** Примечание. Сейчас — только «товар, количество» из данных старой версии. */
  readonly note?: string
}

/** Человек взял в долг. */
export interface TakenTransaction extends TransactionBase {
  readonly type: 'taken'
}

/** Человек вернул деньги. */
export interface PaymentTransaction extends TransactionBase {
  readonly type: 'payment'
}

export type Transaction = TakenTransaction | PaymentTransaction
