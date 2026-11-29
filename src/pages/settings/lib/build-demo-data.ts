import type { Employee } from '@/entities/employee'
import type { Pavilion } from '@/entities/pavilion'
import type { Shop } from '@/entities/shop'
import type { Transaction } from '@/entities/transaction'

export interface DemoData {
  readonly pavilions: Pavilion[]
  readonly shops: Shop[]
  readonly employees: Employee[]
  readonly transactions: Transaction[]
}

const DAY_MS = 24 * 60 * 60 * 1000
const MINUTE_MS = 60 * 1000
const HISTORY_DAYS = 14

const PAVILIONS: readonly { name: string; shops: readonly string[] }[] = [
  {
    name: 'Павильон 1',
    shops: ['Ахмад стройматериалы', 'Мир плитки', 'Бобур электрика', 'Сардор краски'],
  },
  {
    name: 'Павильон 2',
    shops: ['Сантехника Алишер', 'Двери и окна', 'Гипсокартон плюс', 'Ламинат центр'],
  },
  {
    name: 'Павильон 3',
    shops: ['Обои Нигора', 'Инструменты Рустам', 'Кафель Юлдуз', 'Цемент оптом'],
  },
]

const EMPLOYEES = ['Акмаль', 'Дилшод', 'Жасур', 'Улугбек', 'Санжар', 'Шахзод', 'Бехзод', 'Фарход']

interface Product {
  readonly name: string
  /** Формы единицы: 1, 2–4, 5+ («мешок», «мешка», «мешков»). */
  readonly unit: readonly [string, string, string]
  readonly price: number
  readonly maxQty: number
}

const PRODUCTS: readonly Product[] = [
  { name: 'Рис девзира', unit: ['мешок', 'мешка', 'мешков'], price: 300_000, maxQty: 3 },
  { name: 'Масло', unit: ['бутылка', 'бутылки', 'бутылок'], price: 90_000, maxQty: 6 },
  { name: 'Мясо', unit: ['кг', 'кг', 'кг'], price: 95_000, maxQty: 8 },
  { name: 'Сахар', unit: ['мешок', 'мешка', 'мешков'], price: 450_000, maxQty: 2 },
  { name: 'Мука', unit: ['мешок', 'мешка', 'мешков'], price: 250_000, maxQty: 3 },
  { name: 'Фрукты', unit: ['ящик', 'ящика', 'ящиков'], price: 120_000, maxQty: 4 },
]

const PAYMENTS = [50_000, 100_000, 100_000, 150_000, 200_000, 300_000] as const

/** Роли магазинов, чтобы в примере были все случаи, которые показывает UI. */
const OVERPAID_SHOP = 2 // «Бобур электрика» — переплата
const SETTLED_SHOP = 3 // «Сардор краски» — долга нет
const CANCELLED_SHOP = 0 // у «Ахмад стройматериалы» есть отменённая операция
const TODAY_SHOPS = new Set([0, 1, 4, 6, 9]) // операции за сегодня — для отчёта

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

function plural(n: number, [one, few, many]: readonly [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

/**
 * Пример базы для знакомства с приложением: 3 павильона, 12 магазинов, сотрудники
 * и история операций за две недели (долги, оплаты, переплата, отмена, операции за сегодня).
 * Все времена — не позже `now`.
 */
export function buildDemoData(now: number, seed = 2026): DemoData {
  const random = createRandom(seed)
  const id = () => crypto.randomUUID()
  const startOfToday = new Date(new Date(now).setHours(0, 0, 0, 0)).getTime()

  const pavilions: Pavilion[] = []
  const shops: Shop[] = []
  const employees: Employee[] = []
  const transactions: Transaction[] = []

  for (const p of PAVILIONS) {
    const pavilion: Pavilion = { id: id(), name: p.name }
    pavilions.push(pavilion)
    for (const name of p.shops) {
      shops.push({ id: id(), pavilionId: pavilion.id, name, phone: '' })
    }
  }

  shops.forEach((shop, index) => {
    const staff: Employee[] = Array.from({ length: random.int(1, 2) }, (_, k) => ({
      id: id(),
      shopId: shop.id,
      name: EMPLOYEES[(index * 2 + k) % EMPLOYEES.length] ?? 'Сотрудник',
    }))
    employees.push(...staff)

    // Времена операций: случайные дни в прошлом (8:00–18:59), по возрастанию.
    const times = Array.from({ length: random.int(3, 7) }, () => {
      const day = startOfToday - random.int(1, HISTORY_DAYS - 1) * DAY_MS
      return day + random.int(8, 18) * 60 * MINUTE_MS + random.int(0, 59) * MINUTE_MS
    }).sort((a, b) => a - b)
    if (TODAY_SHOPS.has(index))
      times.push(Math.max(startOfToday, now - random.int(10, 180) * MINUTE_MS))

    let debt = 0
    const employeeId = () => (random.int(0, 2) === 0 ? {} : { employeeId: random.pick(staff).id })

    times.forEach((createdAt, k) => {
      const takesGoods = k === 0 || debt < 50_000 || random.int(0, 9) < 5
      if (takesGoods) {
        const product = random.pick(PRODUCTS)
        const qty = random.int(1, product.maxQty)
        const amount = qty * product.price
        transactions.push({
          id: id(),
          shopId: shop.id,
          type: 'taken',
          product: product.name,
          quantity: `${qty} ${plural(qty, product.unit)}`,
          amount,
          createdAt,
          ...employeeId(),
        })
        debt += amount
      } else {
        const amount = Math.min(random.pick(PAYMENTS), debt)
        transactions.push({
          id: id(),
          shopId: shop.id,
          type: 'payment',
          amount,
          createdAt,
          ...employeeId(),
        })
        debt -= amount
      }
    })

    const lastTime = times.at(-1) ?? now
    const closingTime = Math.min(now, lastTime + 30 * MINUTE_MS)
    if (index === OVERPAID_SHOP) {
      transactions.push({
        id: id(),
        shopId: shop.id,
        type: 'payment',
        amount: debt + 20_000,
        createdAt: closingTime,
      })
    }
    if (index === SETTLED_SHOP && debt > 0) {
      transactions.push({
        id: id(),
        shopId: shop.id,
        type: 'payment',
        amount: debt,
        createdAt: closingTime,
      })
    }
    if (index === CANCELLED_SHOP) {
      // Ошибочная запись, которую сразу отменили.
      transactions.push({
        id: id(),
        shopId: shop.id,
        type: 'taken',
        product: 'Масло',
        quantity: '10 бутылок',
        amount: 900_000,
        createdAt: closingTime,
        cancelledAt: Math.min(now, closingTime + 5 * MINUTE_MS),
      })
    }
  })

  transactions.sort((a, b) => a.createdAt - b.createdAt)
  return { pavilions, shops, employees, transactions }
}
