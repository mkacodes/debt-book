/** «  Магазин   Ахмад » → «Магазин Ахмад». Пробелы внутри схлопываются, по краям — убираются. */
export function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

/** Как `normalizeName`, но пустое значение — ошибка: безымянные записи в справочнике не нужны. */
export function requireName(value: string, what: string): string {
  const name = normalizeName(value)
  if (name === '') throw new Error(`${what}: название не может быть пустым`)
  return name
}

/** Ключ для поиска и сравнения: без регистра, «ё» = «е». */
export function searchKey(value: string): string {
  return normalizeName(value).toLocaleLowerCase('ru-RU').replaceAll('ё', 'е')
}
