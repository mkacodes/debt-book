import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { PavilionPicker } from '@/entities/pavilion'
import type { Shop } from '@/entities/shop'
import { createShopFx } from '@/entities/shop'
import { errorMessage } from '@/shared/lib/errors'
import { showToast } from '@/shared/lib/toast'
import { Button, TextField } from '@/shared/ui'

interface CreateShopFormProps {
  readonly initialName?: string | undefined
  readonly onCreated: (shop: Shop) => void
}

export function CreateShopForm({ initialName = '', onCreated }: CreateShopFormProps) {
  const [create, pending] = useUnit([createShopFx, createShopFx.pending])
  const [name, setName] = useState(initialName)
  const [phone, setPhone] = useState('')
  const [pavilionId, setPavilionId] = useState<string | null>(null)
  const canSubmit = name.trim() !== '' && pavilionId !== null && !pending

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pavilionId === null) return
    try {
      const shop = await create({ pavilionId, name, phone })
      showToast({ text: `Магазин «${shop.name}» создан` })
      onCreated(shop)
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <form className="form" onSubmit={(event) => void submit(event)}>
      <TextField
        label="Название магазина"
        value={name}
        onChange={setName}
        autoFocus={initialName === ''}
      />
      <PavilionPicker value={pavilionId} onChange={setPavilionId} />
      <TextField
        label="Телефон (необязательно)"
        value={phone}
        onChange={setPhone}
        type="tel"
        inputMode="tel"
        placeholder="+998 …"
      />
      <Button type="submit" size="big" disabled={!canSubmit}>
        Создать магазин
      </Button>
    </form>
  )
}
