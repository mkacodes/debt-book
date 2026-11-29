import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { createPavilionFx } from '@/entities/pavilion'
import { errorMessage } from '@/shared/lib/errors'
import { back, replace } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, Screen, TextField } from '@/shared/ui'

const FORM_ID = 'new-pavilion'

export function NewPavilionPage() {
  const [create, pending, goBack, replaceRoute] = useUnit([
    createPavilionFx,
    createPavilionFx.pending,
    back,
    replace,
  ])
  const [name, setName] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      const pavilion = await create(name)
      showToast({ text: `${pavilion.name} добавлен` })
      replaceRoute({ name: 'pavilion', pavilionId: pavilion.id })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Новый павильон"
      onBack={goBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className="btn btn--ink btn--big"
          disabled={!name.trim() || pending}
        >
          <IconCheck size={22} /> Добавить павильон
        </button>
      }
    >
      <form id={FORM_ID} className="card form" onSubmit={(event) => void submit(event)}>
        <TextField
          label="Название павильона"
          value={name}
          onChange={setName}
          placeholder="Павильон 3"
          autoFocus
        />
      </form>
    </Screen>
  )
}
