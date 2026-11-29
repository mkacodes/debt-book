export type TransactionType = 'taken' | 'payment'

/**
 * Общие поля операции. Операции — append-only лог: после создания
 * меняется только `cancelledAt` (отмена вместо удаления).
 */
interface TransactionBase {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly shopId: string
  /** Кто из сотрудников магазина брал товар / платил. Может быть неизвестен. */
  readonly employeeId?: string
  /** Целое число сумов (UZS), > 0. У 'taken' — итоговая сумма, введённая вручную. */
  readonly amount: number
  /** Timestamp в мс. */
  readonly createdAt: number
  /** Timestamp отмены в мс. Есть — операция не участвует в расчёте долга. */
  readonly cancelledAt?: number
}

/** Магазин взял товар в долг. */
export interface TakenTransaction extends TransactionBase {
  readonly type: 'taken'
  /** Свободный текст: «рис», «масло». Только для справки. */
  readonly product?: string
  /** Свободный текст: «2 мешка», «5 кг». Только для справки. */
  readonly quantity?: string
}

/** Магазин внёс оплату. */
export interface PaymentTransaction extends TransactionBase {
  readonly type: 'payment'
}

export type Transaction = TakenTransaction | PaymentTransaction
