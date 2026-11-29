import { Dexie } from 'dexie'
import { describe, expect, it } from 'vitest'
import { createDb } from './db'

describe('обновление базы v1 → v2', () => {
  it('переносит сотрудников в людей и операции к людям', async () => {
    const name = 'upgrade-test'
    const old = new Dexie(name)
    old.version(1).stores({
      pavilions: 'id, name',
      shops: 'id, pavilionId, name',
      employees: 'id, shopId',
      transactions: 'id, shopId, [shopId+createdAt], createdAt',
    })
    await old.table('pavilions').add({ id: 'p', name: 'П' })
    await old.table('shops').add({ id: 's', pavilionId: 'p', name: 'Ахмад', phone: '' })
    await old.table('employees').add({ id: 'e', shopId: 's', name: 'Акмаль' })
    await old.table('transactions').bulkAdd([
      { id: 't1', shopId: 's', employeeId: 'e', type: 'taken', amount: 100, createdAt: 1 },
      { id: 't2', shopId: 's', type: 'payment', amount: 40, createdAt: 2 },
    ])
    old.close()

    const db = createDb(name)
    const persons = await db.table('persons').toArray()
    expect(persons.map((p: { name: string }) => p.name).sort()).toStrictEqual(['Акмаль', 'Ахмад'])
    const tx = await db.table('transactions').where('personId').equals('e').toArray()
    expect(tx.map((t: { id: string }) => t.id)).toStrictEqual(['t1'])
    expect(await db.table('shops').get('s')).toStrictEqual({
      id: 's',
      pavilionId: 'p',
      name: 'Ахмад',
    })
    expect(db.tables.map((t) => t.name)).not.toContain('employees')
    db.close()
  })
})
