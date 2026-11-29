import { createEffect, createStore, sample } from 'effector'
import { createEmployee, listEmployees } from '../api/employee-repo'
import type { Employee } from './types'

export const loadEmployeesFx = createEffect(listEmployees)
export const createEmployeeFx = createEffect(createEmployee)

export const $employees = createStore<readonly Employee[]>([]).on(
  loadEmployeesFx.doneData,
  (_, list) => list,
)

export const $employeesById = $employees.map((list) => new Map(list.map((e) => [e.id, e])))

sample({ clock: createEmployeeFx.done, target: loadEmployeesFx })
