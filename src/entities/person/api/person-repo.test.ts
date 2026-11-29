import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { createPerson, listPersons } from './person-repo'

beforeEach(async () => {
  await clearDb()
  await db.table('shops').put({ id: 's1', pavilionId: 'p', name: 'S' })
})

describe('person-repo', () => {
  it('создаёт человека магазина, телефон необязателен', async () => {
    const a = await createPerson({ shopId: 's1', name: ' Ахмад  ака ', phone: ' +998 90 ' })
    const b = await createPerson({ shopId: 's1', name: 'Бобур' })
    expect(a).toMatchObject({ shopId: 's1', name: 'Ахмад ака', phone: '+998 90' })
    expect(b.phone).toBe('')
    expect((await listPersons()).map((p) => p.name)).toStrictEqual(['Ахмад ака', 'Бобур'])
  })

  it('магазин должен существовать, имя — не пустое', async () => {
    await expect(createPerson({ shopId: 'nope', name: 'X' })).rejects.toThrow('магазин')
    await expect(createPerson({ shopId: 's1', name: ' ' })).rejects.toThrow('пустым')
  })
})
