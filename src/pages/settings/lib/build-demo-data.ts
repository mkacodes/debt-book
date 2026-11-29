import type { Pavilion } from '@/entities/pavilion'
import type { Person } from '@/entities/person'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'

export interface DemoData {
  readonly pavilions: Pavilion[]
  readonly shops: Shop[]
  readonly persons: Person[]
  readonly transactions: Transaction[]
}

const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const HISTORY_DAYS = 14

/** Павильон → магазины → люди. */
const MARKET: readonly {
  name: string
  shops: readonly { name: string; people: readonly string[] }[]
}[] = [
  {
    name: 'Павильон 1',
    shops: [
      { name: 'Магазин №3', people: ['Ахмад ака', 'Бобур', 'Дильшод'] },
      { name: 'Магазин №7', people: ['Акмаль', 'Жасур'] },
      { name: 'Магазин №12', people: ['Улугбек'] },
    ],
  },
  {
    name: 'Павильон 2',
    shops: [
      { name: 'Магазин №5', people: ['Санжар', 'Шахзод'] },
      { name: 'Магазин №9', people: ['Бехзод', 'Фарход', 'Рустам'] },
      { name: 'Магазин №15', people: ['Нодир'] },
    ],
  },
  {
    name: 'Павильон 3',
    shops: [
      { name: 'Магазин №8', people: ['Отабек', 'Шерзод'] },
      { name: 'Магазин №14', people: ['Анвар', 'Тимур'] },
      { name: 'Магазин №21', people: ['Сардор', 'Ислом'] },
    ],
  },
]

const DEBTS = [50_000, 100_000, 150_000, 200_000, 300_000, 500_000] as const
const PAYMENTS = [10_000, 20_000, 50_000, 50_000, 100_000, 100_000] as const

/** Роли людей (по порядку в MARKET), чтобы в примере были все случаи, которые показывает UI. */
const CANCELLED = 0 // «Ахмад ака» — есть отменённая операция
const OVERPAID = 1 // «Бобур» — переплата 20 000
const SETTLED = 2 // «Дильшод» — всё оплатил
const NEVER_PAID = 11 // «Нодир» — давно без оплаты
const TODAY = new Set([0, 3, 6, 9, 12]) // операции за сегодня — для отчёта

/** Детерминированный генератор случайных чисел (mulberry32): одинаковый пример при одном seed. */
function createRandom(seed: number) {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1))
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)] as T
  return { int, pick }
}

/**
 * Пример базы для знакомства с приложением: 3 павильона, 9 магазинов, 18 человек
 * и история долгов и оплат за две недели (переплата, «всё оплатил», отмена, операции
 * за сегодня). Все времена — не позже `now`.
 */
export function buildDemoData(now: number, seed = 2026): DemoData {
  const random = createRandom(seed)
  const id = () => crypto.randomUUID()
  const startOfToday = new Date(new Date(now).setHours(0, 0, 0, 0)).getTime()
  const pastTime = (minDays: number) => {
    const day = startOfToday - random.int(minDays, HISTORY_DAYS - 1) * DAY_MS
    return day + random.int(8, 18) * 60 * MINUTE_MS + random.int(0, 59) * MINUTE_MS
  }

  const pavilions: Pavilion[] = []
  const shops: Shop[] = []
  const persons: Person[] = []
  const transactions: Transaction[] = []

  for (const p of MARKET) {
    const pavilion: Pavilion = { id: id(), name: p.name }
    pavilions.push(pavilion)
    for (const s of p.shops) {
      const shop: Shop = { id: id(), pavilionId: pavilion.id, name: s.name }
      shops.push(shop)
      for (const name of s.people) persons.push({ id: id(), shopId: shop.id, name, phone: '' })
    }
  }

  persons.forEach((person, index) => {
    const add = (type: Transaction['type'], amount: number, createdAt: number, extra = {}) => {
      transactions.push({ id: id(), personId: person.id, type, amount, createdAt, ...extra })
    }

    if (index === NEVER_PAID) {
      add('taken', 300_000, pastTime(9))
      add('taken', 150_000, pastTime(5))
      return
    }

    const times = Array.from({ length: random.int(3, 6) }, () => pastTime(1)).sort((a, b) => a - b)
    if (TODAY.has(index)) times.push(Math.max(startOfToday, now - random.int(10, 180) * MINUTE_MS))

    let debt = 0
    times.forEach((createdAt, k) => {
      if (k === 0 || debt < 10_000 || random.int(0, 9) < 4) {
        const amount = random.pick(DEBTS)
        add('taken', amount, createdAt)
        debt += amount
      } else {
        const amount = Math.min(random.pick(PAYMENTS), debt)
        add('payment', amount, createdAt)
        debt -= amount
      }
    })

    const closing = Math.min(now, (times.at(-1) ?? now) + 30 * MINUTE_MS)
    if (index === OVERPAID) add('payment', debt + 20_000, closing)
    if (index === SETTLED && debt > 0) add('payment', debt, closing)
    if (index === CANCELLED) {
      // Ошибочная запись, которую сразу отменили.
      add('taken', 900_000, closing, { cancelledAt: Math.min(now, closing + 5 * MINUTE_MS) })
    }
  })

  transactions.sort((a, b) => a.createdAt - b.createdAt)
  return { pavilions, shops, persons, transactions }
}
