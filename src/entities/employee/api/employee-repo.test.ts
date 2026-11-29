import { beforeEach, describe, expect, it } from 'vitest'
import { clearDb, db } from '@/shared/api'
import { createEmployee, listEmployees } from './employee-repo'

beforeEach(async () => {
  await clearDb()
  await db.table('shops').put({ id: 's1', pavilionId: 'p', name: 'S', phone: '' })
})

describe('employee-repo', () => {
  it('создаёт сотрудника магазина', async () => {
    const e = await createEmployee({ shopId: 's1', name: ' Акмаль ' })
    expect(e).toMatchObject({ shopId: 's1', name: 'Акмаль' })
    expect(await listEmployees()).toStrictEqual([e])
  })

  it('магазин должен существовать', async () => {
    await expect(createEmployee({ shopId: 'nope', name: 'X' })).rejects.toThrow('магазин')
  })
})
