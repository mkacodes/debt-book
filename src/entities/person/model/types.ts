/** Человек, который берёт в долг. Павильон → Магазин → Человек. */
export interface Person {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly shopId: string
  readonly name: string
  /** Может быть пустым. */
  readonly phone: string
}
