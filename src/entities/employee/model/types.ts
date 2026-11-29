/** Сотрудник магазина — тот, кто фактически забирает товар. */
export interface Employee {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly shopId: string
  readonly name: string
}
