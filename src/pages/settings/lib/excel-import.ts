import type { Pavilion } from '@/entities/pavilion'
import type { Person } from '@/entities/person'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import { parseMoney } from '@/shared/lib/money'
import { normalizeName, searchKey } from '@/shared/lib/text'

/** Колонки листа: одна строка — один человек. */
export const IMPORT_HEADERS = ['Павильон', 'Магазин', 'Человек', 'Телефон', 'Долг'] as const

export interface ImportRow {
  readonly pavilion: string
  readonly shop: string
  readonly person: string
  readonly phone: string
  /** Текущий долг; отрицательный — переплата. */
  readonly debt: number
}

export interface ImportData {
  readonly pavilions: Pavilion[]
  readonly shops: Shop[]
  readonly persons: Person[]
  readonly transactions: Transaction[]
}

export class ImportError extends Error {
  override name = 'ImportError'
}

const MAX_SHOWN_PROBLEMS = 5

const cellText = (value: unknown) =>
  value === undefined || value === null ? '' : normalizeName(String(value))

/** «100 000», «100к», 100000, «-20 000» → число; пусто → 0; иначе null. */
function parseDebt(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return 0
  if (typeof value === 'number') return Number.isSafeInteger(value) ? value : null
  const text = String(value).trim()
  if (text === '' || text === '0') return 0
  const negative = /^[-−]/.test(text)
  const amount = parseMoney(negative ? text.slice(1) : text)
  if (amount === null) return null
  return negative ? -amount : amount
}

/**
 * Строки листа (первая — заголовок) → проверенные строки импорта.
 * Пустые строки пропускаются. Ошибки собираются с номерами строк Excel.
 */
export function parseImportRows(rows: readonly (readonly unknown[])[]): ImportRow[] {
  const [header = [], ...body] = rows
  const headerOk = IMPORT_HEADERS.every(
    (name, i) => searchKey(cellText(header[i])) === searchKey(name),
  )
  if (!headerOk) {
    throw new ImportError(
      `Первая строка таблицы должна быть: ${IMPORT_HEADERS.join(' | ')}. Скачайте пример и заполните его.`,
    )
  }

  const problems: string[] = []
  const seen = new Set<string>()
  const result: ImportRow[] = []

  body.forEach((cells, index) => {
    const line = index + 2 // номер строки в Excel
    if (cells.every((c) => cellText(c) === '')) return
    const pavilion = cellText(cells[0])
    const shop = cellText(cells[1])
    const person = cellText(cells[2])
    const phone = cellText(cells[3])
    const debt = parseDebt(cells[4])

    if (!pavilion || !shop || !person) {
      problems.push(`строка ${line}: нужно заполнить павильон, магазин и человека`)
      return
    }
    if (debt === null) {
      problems.push(`строка ${line}: не понял долг «${cellText(cells[4])}»`)
      return
    }
    const key = [pavilion, shop, person].map(searchKey).join('|')
    if (seen.has(key)) {
      problems.push(`строка ${line}: ${person} (${shop}, ${pavilion}) уже есть выше`)
      return
    }
    seen.add(key)
    result.push({ pavilion, shop, person, phone, debt })
  })

  if (problems.length > 0) {
    const shown = problems.slice(0, MAX_SHOWN_PROBLEMS).join('; ')
    const more =
      problems.length > MAX_SHOWN_PROBLEMS ? ` и ещё ${problems.length - MAX_SHOWN_PROBLEMS}` : ''
    throw new ImportError(`В таблице ошибки: ${shown}${more}.`)
  }
  if (result.length === 0) throw new ImportError('В таблице нет ни одного человека.')
  return result
}

/**
 * Строки → записи базы. Одинаковые павильоны и магазины (без учёта регистра) объединяются.
 * Долг становится операцией «Начальный долг», переплата — оплатой; время — `at`.
 */
export function buildImportData(
  rows: readonly ImportRow[],
  at: number,
  newId: () => string = () => crypto.randomUUID(),
): ImportData {
  const data: ImportData = { pavilions: [], shops: [], persons: [], transactions: [] }
  const pavilionIds = new Map<string, string>()
  const shopIds = new Map<string, string>()

  for (const row of rows) {
    const pavilionKey = searchKey(row.pavilion)
    let pavilionId = pavilionIds.get(pavilionKey)
    if (!pavilionId) {
      pavilionId = newId()
      pavilionIds.set(pavilionKey, pavilionId)
      data.pavilions.push({ id: pavilionId, name: row.pavilion })
    }

    const shopKey = `${pavilionKey}|${searchKey(row.shop)}`
    let shopId = shopIds.get(shopKey)
    if (!shopId) {
      shopId = newId()
      shopIds.set(shopKey, shopId)
      data.shops.push({ id: shopId, pavilionId, name: row.shop })
    }

    const person: Person = { id: newId(), shopId, name: row.person, phone: row.phone }
    data.persons.push(person)
    if (row.debt !== 0) {
      data.transactions.push({
        id: newId(),
        personId: person.id,
        type: row.debt > 0 ? 'taken' : 'payment',
        amount: Math.abs(row.debt),
        createdAt: at,
        note: row.debt > 0 ? 'Начальный долг' : 'Начальная переплата',
      })
    }
  }
  return data
}

const example = (pavilion: string, shop: string, person: string, debt: number): ImportRow => ({
  pavilion,
  shop,
  person,
  phone: '',
  debt,
})

/** Пример для скачивания: 3 павильона, 9 магазинов, 18 человек с долгами. */
export const EXAMPLE_ROWS: readonly ImportRow[] = [
  example('Павильон 1', 'Магазин №3', 'Ахмад ака', 1_250_000),
  example('Павильон 1', 'Магазин №3', 'Бобур', -20_000),
  example('Павильон 1', 'Магазин №3', 'Дильшод', 0),
  example('Павильон 1', 'Магазин №7', 'Акмаль', 640_000),
  example('Павильон 1', 'Магазин №7', 'Жасур', 300_000),
  example('Павильон 1', 'Магазин №12', 'Улугбек', 150_000),
  example('Павильон 2', 'Магазин №5', 'Санжар', 500_000),
  example('Павильон 2', 'Магазин №5', 'Шахзод', 0),
  example('Павильон 2', 'Магазин №9', 'Бехзод', 220_000),
  example('Павильон 2', 'Магазин №9', 'Фарход', 90_000),
  example('Павильон 2', 'Магазин №9', 'Рустам', 1_000_000),
  example('Павильон 2', 'Магазин №15', 'Нодир', 450_000),
  example('Павильон 3', 'Магазин №8', 'Отабек', 350_000),
  example('Павильон 3', 'Магазин №8', 'Шерзод', 0),
  example('Павильон 3', 'Магазин №14', 'Анвар', 2_190_000),
  example('Павильон 3', 'Магазин №14', 'Тимур', 120_000),
  example('Павильон 3', 'Магазин №21', 'Сардор', 800_000),
  example('Павильон 3', 'Магазин №21', 'Ислом', 60_000),
]
