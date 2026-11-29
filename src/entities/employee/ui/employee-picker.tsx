import { useUnit } from 'effector-react'
import { useState } from 'react'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button, Chips } from '@/shared/ui'
import { $employees, createEmployeeFx } from '../model/employees'

interface EmployeePickerProps {
  readonly shopId: string
  readonly label: string
  readonly value: string | null
  readonly onChange: (employeeId: string | null) => void
}

/** Кто брал / платил — необязательно. Нового сотрудника можно добавить прямо здесь. */
export function EmployeePicker({ shopId, label, value, onChange }: EmployeePickerProps) {
  const [employees, create, pending] = useUnit([
    $employees,
    createEmployeeFx,
    createEmployeeFx.pending,
  ])
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const options = employees
    .filter((e) => e.shopId === shopId)
    .map((e) => ({ id: e.id, label: e.name }))

  async function add() {
    try {
      const employee = await create({ shopId, name })
      onChange(employee.id)
      setName('')
      setAdding(false)
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <section className="group">
      <h2 className="group__title">{label}</h2>
      <Chips
        options={options}
        value={value}
        onChange={onChange}
        extra={
          !adding && (
            <button type="button" className="chip chip--add" onClick={() => setAdding(true)}>
              + Новый
            </button>
          )
        }
      />
      {adding && (
        <div className="inline-add">
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Имя сотрудника"
            aria-label="Имя сотрудника"
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Enter' && name.trim()) {
                event.preventDefault()
                void add()
              }
            }}
          />
          <Button onClick={() => void add()} disabled={pending || !name.trim()}>
            OK
          </Button>
        </div>
      )}
    </section>
  )
}
