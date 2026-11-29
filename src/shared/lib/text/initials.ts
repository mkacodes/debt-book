/** «Ахмад ака» → «АА», «Бобур» → «БО». Для аватара человека. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = [...(words[0] ?? '')]
  const second = words[1] ? [...words[1]] : []
  const letters = second.length > 0 ? [first[0], second[0]] : first.slice(0, 2)
  return letters.join('').toLocaleUpperCase('ru-RU')
}

/** Значок павильона/магазина: номер из названия («Магазин №14» → «14»), иначе инициалы. */
export function badgeText(name: string): string {
  const number = /\d+/.exec(name)?.[0]
  if (number) return number.length > 3 ? number.slice(0, 3) : number
  return initials(name)
}
