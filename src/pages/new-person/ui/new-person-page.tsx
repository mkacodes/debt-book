import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { createPersonFx } from '@/entities/person'
import { $shopsById } from '@/entities/shop'
import { errorMessage } from '@/shared/lib/errors'
import { back, replace } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, Screen, TextField } from '@/shared/ui'

const FORM_ID = 'new-person'

export function NewPersonPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, create, pending, goBack, replaceRoute] = useUnit([
    $shopsById,
    createPersonFx,
    createPersonFx.pending,
    back,
    replace,
  ])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      const person = await create({ shopId, name, phone })
      showToast({ text: `${person.name} добавлен` })
      replaceRoute({ name: 'person', personId: person.id })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Новый человек"
      subtitle={shopsById.get(shopId)?.name}
      onBack={goBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className="btn btn--ink btn--big"
          disabled={!name.trim() || pending}
        >
          <IconCheck size={22} /> Добавить человека
        </button>
      }
    >
      <form id={FORM_ID} className="card form" onSubmit={(event) => void submit(event)}>
        <TextField label="Имя" value={name} onChange={setName} placeholder="Ахмад ака" autoFocus />
        <TextField
          label="Телефон (необязательно)"
          value={phone}
          onChange={setPhone}
          type="tel"
          inputMode="tel"
          placeholder="+998 …"
        />
      </form>
    </Screen>
  )
}
