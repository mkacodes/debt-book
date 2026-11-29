/** Русское склонение по числу: plural(3, ['магазин', 'магазина', 'магазинов']) → «магазина». */
export function plural(n: number, [one, few, many]: readonly [string, string, string]): string {
  const mod10 = Math.abs(n) % 10
  const mod100 = Math.abs(n) % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

/** «3 магазина», «5 должников». */
export function countLabel(n: number, forms: readonly [string, string, string]): string {
  return `${n} ${plural(n, forms)}`
}
