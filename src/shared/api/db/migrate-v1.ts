/**
 * Миграция данных схемы v1 (Магазин → Сотрудник, долг магазина) в v2
 * (Магазин → Человек, долг человека). Чистая функция: её используют и
 * обновление IndexedDB, и импорт старых бэкапов.
 *
 * Правила:
 * - каждый сотрудник становится человеком того же магазина (id сохраняется);
 * - операция с сотрудником этого магазина переходит к нему;
 * - операции без сотрудника — к человеку с именем магазина (создаётся при необходимости,
 *   получает телефон магазина);
 * - «товар, количество» сохраняются в примечании `note`.
 */

export interface V1Shop {
  readonly id: string
  readonly pavilionId: string
  readonly name: string
  readonly phone?: string
}

export interface V1Employee {
  readonly id: string
  readonly shopId: string
  readonly name: string
}

export interface V1Transaction {
  readonly id: string
  readonly shopId: string
  readonly employeeId?: string
  readonly type: 'taken' | 'payment'
  readonly product?: string
  readonly quantity?: string
  readonly amount: number
  readonly createdAt: number
  readonly cancelledAt?: number
}

export interface V2Shop {
  readonly id: string
  readonly pavilionId: string
  readonly name: string
}

export interface V2Person {
  readonly id: string
  readonly shopId: string
  readonly name: string
  readonly phone: string
}

export interface V2Transaction {
  readonly id: string
  readonly personId: string
  readonly type: 'taken' | 'payment'
  readonly amount: number
  readonly createdAt: number
  readonly cancelledAt?: number
  readonly note?: string
}

export interface V1Data {
  readonly shops: readonly V1Shop[]
  readonly employees: readonly V1Employee[]
  readonly transactions: readonly V1Transaction[]
}

export interface V2Data {
  readonly shops: V2Shop[]
  readonly persons: V2Person[]
  readonly transactions: V2Transaction[]
}

export function migrateV1(data: V1Data, newId: () => string = () => crypto.randomUUID()): V2Data {
  const shopsById = new Map(data.shops.map((s) => [s.id, s]))
  const persons: V2Person[] = data.employees.map((e) => ({
    id: e.id,
    shopId: e.shopId,
    name: e.name,
    phone: '',
  }))
  const employeeShop = new Map(data.employees.map((e) => [e.id, e.shopId]))
  const shopPerson = new Map<string, string>()

  const personFor = (t: V1Transaction): string => {
    if (t.employeeId !== undefined && employeeShop.get(t.employeeId) === t.shopId) {
      return t.employeeId
    }
    const existing = shopPerson.get(t.shopId)
    if (existing) return existing
    const shop = shopsById.get(t.shopId)
    const person: V2Person = {
      id: newId(),
      shopId: t.shopId,
      name: shop?.name ?? 'Без имени',
      phone: shop?.phone ?? '',
    }
    persons.push(person)
    shopPerson.set(t.shopId, person.id)
    return person.id
  }

  const transactions = data.transactions.map((t): V2Transaction => {
    const note = [t.product, t.quantity]
      .filter((s) => s !== undefined && s.trim() !== '')
      .join(', ')
    return {
      id: t.id,
      personId: personFor(t),
      type: t.type,
      amount: t.amount,
      createdAt: t.createdAt,
      ...(t.cancelledAt !== undefined ? { cancelledAt: t.cancelledAt } : {}),
      ...(note ? { note } : {}),
    }
  })

  return {
    shops: data.shops.map(({ id, pavilionId, name }) => ({ id, pavilionId, name })),
    persons,
    transactions,
  }
}
