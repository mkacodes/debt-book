import { db } from '@/shared/api'
import { normalizeName, requireName } from '@/shared/lib/text'
import type { Shop } from '../model/types'

const shops = () => db.table<Shop, string>('shops')

export interface NewShop {
  readonly pavilionId: string
  readonly name: string
  readonly phone?: string
}

/** Все магазины по алфавиту. Магазинов на рынке — сотни, не больше: держим в памяти целиком. */
export async function listShops(): Promise<Shop[]> {
  const list = await shops().toArray()
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export async function getShop(id: string): Promise<Shop | undefined> {
  return shops().get(id)
}

export async function createShop(input: NewShop): Promise<Shop> {
  const shop: Shop = {
    id: crypto.randomUUID(),
    pavilionId: input.pavilionId,
    name: requireName(input.name, 'Магазин'),
    phone: normalizeName(input.phone ?? ''),
  }
  await db.transaction('rw', ['pavilions', 'shops'], async () => {
    const pavilion = await db.table('pavilions').get(input.pavilionId)
    if (!pavilion) throw new Error('Магазин: павильон не найден')
    await shops().add(shop)
  })
  return shop
}
