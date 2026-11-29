/**
 * Магазин внутри павильона. В магазине — люди, которые берут в долг.
 * Долг магазина НЕ хранится: это сумма долгов его людей.
 */
export interface Shop {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly pavilionId: string
  readonly name: string
}
