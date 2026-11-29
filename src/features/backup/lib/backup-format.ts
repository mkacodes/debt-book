import type { Pavilion } from '@/entities/pavilion'
import type { Person } from '@/entities/person'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import { migrateV1 } from '@/shared/api'
import type { V1Employee, V1Shop, V1Transaction } from '@/shared/api'
import { isMoney } from '@/shared/lib/money'

export const BACKUP_FORMAT = 'debt-book-backup'
export const BACKUP_VERSION = 2

export interface BackupData {
  readonly pavilions: readonly Pavilion[]
  readonly shops: readonly Shop[]
  readonly persons: readonly Person[]
  readonly transactions: readonly Transaction[]
}

export interface Backup {
  readonly format: typeof BACKUP_FORMAT
  readonly version: typeof BACKUP_VERSION
  readonly exportedAt: number
  readonly data: BackupData
}

export class BackupError extends Error {
  override name = 'BackupError'
}

export function makeBackup(data: BackupData, exportedAt: number): Backup {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt, data }
}

type Obj = Record<string, unknown>

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isId = (v: unknown): v is string => typeof v === 'string' && v !== ''
const isTimestamp = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

function fail(message: string): never {
  throw new BackupError(`Файл бэкапа повреждён: ${message}`)
}

function list(data: Obj, key: string): Obj[] {
  const value = data[key]
  if (!Array.isArray(value)) fail(`нет списка «${key}»`)
  return value.map((item, index) => (isObj(item) ? item : fail(`${key}[${index}] — не объект`)))
}

function uniqueIds(items: readonly Obj[], key: string): Set<string> {
  const ids = new Set<string>()
  items.forEach((item, index) => {
    const id = item['id']
    if (!isId(id)) fail(`${key}[${index}]: нет id`)
    if (ids.has(id)) fail(`${key}: id ${id} повторяется`)
    ids.add(id)
  })
  return ids
}

function text(item: Obj, field: string, where: string, { required = true } = {}): string {
  const value = item[field]
  if (typeof value !== 'string') fail(`${where}: поле ${field} должно быть строкой`)
  if (required && value.trim() === '') fail(`${where}: пустое поле ${field}`)
  return value
}

function money(item: Obj, where: string): number {
  const amount = item['amount']
  if (typeof amount !== 'number' || !isMoney(amount) || amount <= 0)
    fail(`${where}: неверная сумма`)
  return amount
}

function timestamps(item: Obj, where: string) {
  const createdAt = item['createdAt']
  if (!isTimestamp(createdAt)) fail(`${where}: неверное время`)
  const cancelledAt = item['cancelledAt']
  if (cancelledAt !== undefined && !isTimestamp(cancelledAt))
    fail(`${where}: неверное время отмены`)
  return { createdAt, ...(cancelledAt !== undefined ? { cancelledAt } : {}) }
}

function type(item: Obj, where: string): 'taken' | 'payment' {
  const value = item['type']
  if (value === 'taken' || value === 'payment') return value
  return fail(`${where}: неизвестный тип ${String(value)}`)
}

function parsePavilions(data: Obj): Pavilion[] {
  const raw = list(data, 'pavilions')
  uniqueIds(raw, 'pavilions')
  return raw.map((p, i) => ({ id: p['id'] as string, name: text(p, 'name', `павильон ${i + 1}`) }))
}

/** Проверка данных текущей версии: типы, уникальность id и все ссылки. */
function parseV2Data(data: Obj): BackupData {
  const pavilions = parsePavilions(data)
  const pavilionIds = new Set(pavilions.map((p) => p.id))

  const rawShops = list(data, 'shops')
  const rawPersons = list(data, 'persons')
  const rawTransactions = list(data, 'transactions')
  const shopIds = uniqueIds(rawShops, 'shops')
  const personIds = uniqueIds(rawPersons, 'persons')
  uniqueIds(rawTransactions, 'transactions')

  const shops: Shop[] = rawShops.map((s, i) => {
    const where = `магазин ${i + 1}`
    const pavilionId = text(s, 'pavilionId', where)
    if (!pavilionIds.has(pavilionId)) fail(`${where}: павильон не найден`)
    return { id: s['id'] as string, pavilionId, name: text(s, 'name', where) }
  })

  const persons: Person[] = rawPersons.map((p, i) => {
    const where = `человек ${i + 1}`
    const shopId = text(p, 'shopId', where)
    if (!shopIds.has(shopId)) fail(`${where}: магазин не найден`)
    const phone = p['phone'] === undefined ? '' : text(p, 'phone', where, { required: false })
    return { id: p['id'] as string, shopId, name: text(p, 'name', where), phone }
  })

  const transactions: Transaction[] = rawTransactions.map((t, i) => {
    const where = `операция ${i + 1}`
    const personId = text(t, 'personId', where)
    if (!personIds.has(personId)) fail(`${where}: человек не найден`)
    const note =
      t['note'] === undefined ? {} : { note: text(t, 'note', where, { required: false }) }
    return {
      id: t['id'] as string,
      personId,
      type: type(t, where),
      amount: money(t, where),
      ...timestamps(t, where),
      ...note,
    }
  })

  return { pavilions, shops, persons, transactions }
}

/** Бэкап первой версии (долг магазина, сотрудники) → данные текущей версии. */
function parseV1Data(data: Obj): BackupData {
  const pavilions = parsePavilions(data)
  const shops: V1Shop[] = list(data, 'shops').map((s, i) => {
    const where = `магазин ${i + 1}`
    const phone = s['phone'] === undefined ? '' : text(s, 'phone', where, { required: false })
    return {
      id: text(s, 'id', where),
      pavilionId: text(s, 'pavilionId', where),
      name: text(s, 'name', where),
      phone,
    }
  })
  const employees: V1Employee[] = list(data, 'employees').map((e, i) => {
    const where = `сотрудник ${i + 1}`
    return {
      id: text(e, 'id', where),
      shopId: text(e, 'shopId', where),
      name: text(e, 'name', where),
    }
  })
  const transactions: V1Transaction[] = list(data, 'transactions').map((t, i) => {
    const where = `операция ${i + 1}`
    const optional = (field: 'employeeId' | 'product' | 'quantity') =>
      t[field] === undefined ? {} : { [field]: text(t, field, where, { required: false }) }
    return {
      id: text(t, 'id', where),
      shopId: text(t, 'shopId', where),
      type: type(t, where),
      amount: money(t, where),
      ...timestamps(t, where),
      ...optional('employeeId'),
      ...optional('product'),
      ...optional('quantity'),
    }
  })
  const v2 = migrateV1({ shops, employees, transactions })
  // Повторная полная проверка уже в новом виде: ссылки, уникальность.
  return parseV2Data({ pavilions, ...v2 })
}

/**
 * Разбирает и проверяет JSON-бэкап (версии 1 и 2). Возвращает данные в текущем
 * формате и только известные поля — мусор из файла в базу не попадает.
 */
export function parseBackup(json: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new BackupError('Это не файл бэкапа (не JSON)')
  }
  if (!isObj(raw) || raw['format'] !== BACKUP_FORMAT) {
    throw new BackupError('Это не файл бэкапа «Тетради долгов»')
  }
  const version = raw['version']
  if (version !== 1 && version !== 2) {
    throw new BackupError(`Неподдерживаемая версия бэкапа: ${String(version)}`)
  }
  const exportedAt = raw['exportedAt']
  if (!isTimestamp(exportedAt)) fail('нет даты создания')
  const data = raw['data']
  if (!isObj(data)) fail('нет данных')

  return makeBackup(version === 1 ? parseV1Data(data) : parseV2Data(data), exportedAt)
}
