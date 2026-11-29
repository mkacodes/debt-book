/** «Ахмад стройматериалы» → «АС», «Фёдор» → «ФЁ». Для аватара магазина. */
export function shopInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0] ?? ''
  const second = words[1]
  const letters = second
    ? [...first].slice(0, 1).concat([...second].slice(0, 1))
    : [...first].slice(0, 2)
  return letters.join('').toLocaleUpperCase('ru-RU')
}
