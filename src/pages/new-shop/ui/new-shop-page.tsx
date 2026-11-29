import { useUnit } from 'effector-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { $pavilionsById } from '@/entities/pavilion'
import { createShopFx } from '@/entities/shop'
import { errorMessage } from '@/shared/lib/errors'
import { back, replace } from '@/shared/lib/router'
import { showToast } from '@/shared/lib/toast'
import { IconCheck, Screen, TextField } from '@/shared/ui'

const FORM_ID = 'new-shop'

export function NewShopPage({ pavilionId }: { readonly pavilionId: string }) {
  const [pavilionsById, create, pending, goBack, replaceRoute] = useUnit([
    $pavilionsById,
    createShopFx,
    createShopFx.pending,
    back,
    replace,
  ])
  const [name, setName] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      const shop = await create({ pavilionId, name })
      showToast({ text: `${shop.name} добавлен` })
      replaceRoute({ name: 'shop', shopId: shop.id })
    } catch (error) {
      showToast({ text: errorMessage(error), kind: 'error' })
    }
  }

  return (
    <Screen
      title="Новый магазин"
      subtitle={pavilionsById.get(pavilionId)?.name}
      onBack={goBack}
      footer={
        <button
          type="submit"
          form={FORM_ID}
          className="btn btn--ink btn--big"
          disabled={!name.trim() || pending}
        >
          <IconCheck size={22} /> Добавить магазин
        </button>
      }
    >
      <form id={FORM_ID} className="card form" onSubmit={(event) => void submit(event)}>
        <TextField
          label="Название магазина"
          value={name}
          onChange={setName}
          placeholder="Магазин №14"
          autoFocus
        />
      </form>
    </Screen>
  )
}
