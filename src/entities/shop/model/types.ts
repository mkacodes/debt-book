/**
 * Магазин внутри павильона. Долг у магазина НЕ хранится —
 * он всегда считается из операций (`calcDebt` в entities/transaction).
 */
export interface Shop {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly pavilionId: string
  readonly name: string
  readonly phone: string
}
