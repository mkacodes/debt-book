import { db } from '@/shared/api'
import { requireName } from '@/shared/lib/text'
import type { Employee } from '../model/types'

const employees = () => db.table<Employee, string>('employees')

/** Все сотрудники всех магазинов по алфавиту (их немного — держим в памяти). */
export async function listEmployees(): Promise<Employee[]> {
  const list = await employees().toArray()
  return list.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export interface NewEmployee {
  readonly shopId: string
  readonly name: string
}

export async function createEmployee(input: NewEmployee): Promise<Employee> {
  const employee: Employee = {
    id: crypto.randomUUID(),
    shopId: input.shopId,
    name: requireName(input.name, 'Сотрудник'),
  }
  await db.transaction('rw', ['shops', 'employees'], async () => {
    const shop = await db.table('shops').get(input.shopId)
    if (!shop) throw new Error('Сотрудник: магазин не найден')
    await employees().add(employee)
  })
  return employee
}
