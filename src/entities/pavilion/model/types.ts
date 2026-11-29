/** Павильон строительного базара. Верхний уровень: Павильон → Магазин → Сотрудник. */
export interface Pavilion {
  /** `crypto.randomUUID()` */
  readonly id: string
  readonly name: string
}
