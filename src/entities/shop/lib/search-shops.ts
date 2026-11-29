import { searchKey } from '@/shared/lib/text'
import type { Shop } from '../model/types'

/**
 * Поиск магазина по названию, телефону или названию павильона.
 * Без учёта регистра и «ё». Совпадение с начала названия — выше в списке.
 */
export function searchShops(
  shops: readonly Shop[],
  query: string,
  pavilionName: (pavilionId: string) => string = () => '',
): Shop[] {
  const q = searchKey(query)
  if (q === '') return []
  const digits = q.replace(/\D/g, '')

  const scored: { shop: Shop; score: number }[] = []
  for (const shop of shops) {
    const name = searchKey(shop.name)
    let score = -1
    if (name.startsWith(q)) score = 0
    else if (name.split(' ').some((word) => word.startsWith(q))) score = 1
    else if (name.includes(q)) score = 2
    else if (searchKey(pavilionName(shop.pavilionId)).includes(q)) score = 3
    else if (digits.length >= 3 && shop.phone.replace(/\D/g, '').includes(digits)) score = 4
    if (score >= 0) scored.push({ shop, score })
  }

  return scored
    .sort((a, b) => a.score - b.score || a.shop.name.localeCompare(b.shop.name, 'ru'))
    .map(({ shop }) => shop)
}
