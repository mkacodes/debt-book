import { useUnit } from 'effector-react'
import { useState } from 'react'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button, Chips } from '@/shared/ui'
import { $pavilions, createPavilionFx } from '../model/pavilions'

interface PavilionPickerProps {
  readonly value: string | null
  readonly onChange: (pavilionId: string | null) => void
}

/** Выбор павильона; новый павильон создаётся прямо здесь. */
export function PavilionPicker({ value, onChange }: PavilionPickerProps) {
  const [pavilions, create, pending] = useUnit([
    $pavilions,
    createPavilionFx,
    createPavilionFx.pending,
  ])
  const [adding, setAdding] = useState(pavilions.length === 0)
  const [name, setName] = useState('')

  async function add() {
    try {
      const pavilion = await create(name)
      onChange(pavilion.id)
      setName('')
      setAdding(false)
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <section className="group">
      <h2 className="group__title">Павильон</h2>
      <Chips
        options={pavilions.map((p) => ({ id: p.id, label: p.name }))}
        value={value}
        onChange={onChange}
        extra={
          !adding && (
            <button type="button" className="chip chip--add" onClick={() => setAdding(true)}>
              + Новый павильон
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
            placeholder="Название павильона"
            aria-label="Название павильона"
            autoFocus={pavilions.length > 0}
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
