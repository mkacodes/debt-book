import type { Employee } from '@/entities/employee'
import type { Pavilion } from '@/entities/pavilion'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'
import { isMoney } from '@/shared/lib/money'

export const BACKUP_FORMAT = 'debt-book-backup'
export const BACKUP_VERSION = 1

export interface BackupData {
  readonly pavilions: readonly Pavilion[]
  readonly shops: readonly Shop[]
  readonly employees: readonly Employee[]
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

function list(data: Obj, key: keyof BackupData): Obj[] {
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

function optionalText(item: Obj, field: string, where: string): { [k: string]: string } {
  if (item[field] === undefined) return {}
  return { [field]: text(item, field, where, { required: false }) }
}

/**
 * Разбирает и проверяет JSON-бэкап: формат, версия, типы полей, уникальность id
 * и ссылки (магазин → павильон, сотрудник → магазин, операция → магазин/сотрудник).
 * Возвращает только известные поля — мусор из файла в базу не попадает.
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
  if (raw['version'] !== BACKUP_VERSION) {
    throw new BackupError(`Неподдерживаемая версия бэкапа: ${String(raw['version'])}`)
  }
  const exportedAt = raw['exportedAt']
  if (!isTimestamp(exportedAt)) fail('нет даты создания')
  const data = raw['data']
  if (!isObj(data)) fail('нет данных')

  const rawPavilions = list(data, 'pavilions')
  const rawShops = list(data, 'shops')
  const rawEmployees = list(data, 'employees')
  const rawTransactions = list(data, 'transactions')

  const pavilionIds = uniqueIds(rawPavilions, 'pavilions')
  const shopIds = uniqueIds(rawShops, 'shops')
  uniqueIds(rawEmployees, 'employees')
  uniqueIds(rawTransactions, 'transactions')

  const pavilions: Pavilion[] = rawPavilions.map((p, i) => ({
    id: p['id'] as string,
    name: text(p, 'name', `павильон ${i + 1}`),
  }))

  const shops: Shop[] = rawShops.map((s, i) => {
    const where = `магазин ${i + 1}`
    const pavilionId = text(s, 'pavilionId', where)
    if (!pavilionIds.has(pavilionId)) fail(`${where}: павильон не найден`)
    return {
      id: s['id'] as string,
      pavilionId,
      name: text(s, 'name', where),
      phone: text(s, 'phone', where, { required: false }),
    }
  })

  const employeeShop = new Map<string, string>()
  const employees: Employee[] = rawEmployees.map((e, i) => {
    const where = `сотрудник ${i + 1}`
    const shopId = text(e, 'shopId', where)
    if (!shopIds.has(shopId)) fail(`${where}: магазин не найден`)
    const id = e['id'] as string
    employeeShop.set(id, shopId)
    return { id, shopId, name: text(e, 'name', where) }
  })

  const transactions: Transaction[] = rawTransactions.map((t, i) => {
    const where = `операция ${i + 1}`
    const shopId = text(t, 'shopId', where)
    if (!shopIds.has(shopId)) fail(`${where}: магазин не найден`)

    const amount = t['amount']
    if (typeof amount !== 'number' || !isMoney(amount) || amount <= 0) {
      fail(`${where}: неверная сумма`)
    }
    const createdAt = t['createdAt']
    if (!isTimestamp(createdAt)) fail(`${where}: неверное время`)

    const employeeId = t['employeeId']
    if (employeeId !== undefined) {
      if (!isId(employeeId) || employeeShop.get(employeeId) !== shopId) {
        fail(`${where}: сотрудник не из этого магазина`)
      }
    }
    const cancelledAt = t['cancelledAt']
    if (cancelledAt !== undefined && !isTimestamp(cancelledAt))
      fail(`${where}: неверное время отмены`)

    const base = {
      id: t['id'] as string,
      shopId,
      amount,
      createdAt,
      ...(employeeId !== undefined ? { employeeId } : {}),
      ...(cancelledAt !== undefined ? { cancelledAt } : {}),
    }
    switch (t['type']) {
      case 'payment':
        return { ...base, type: 'payment' }
      case 'taken':
        return {
          ...base,
          type: 'taken',
          ...optionalText(t, 'product', where),
          ...optionalText(t, 'quantity', where),
        }
      default:
        return fail(`${where}: неизвестный тип ${String(t['type'])}`)
    }
  })

  return makeBackup({ pavilions, shops, employees, transactions }, exportedAt)
}
