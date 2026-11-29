import { db } from '@/shared/api'
import { requireName } from '@/shared/lib/text'
import type { Pavilion } from '../model/types'

const pavilions = () => db.table<Pavilion, string>('pavilions')

/** Все павильоны по алфавиту. */
export async function listPavilions(): Promise<Pavilion[]> {
  const list = await pavilions().toArray()
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ru', { numeric: true }))
}

export async function createPavilion(name: string): Promise<Pavilion> {
  const pavilion: Pavilion = { id: crypto.randomUUID(), name: requireName(name, 'Павильон') }
  await pavilions().add(pavilion)
  return pavilion
}
