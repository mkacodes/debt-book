import { useUnit } from 'effector-react'
import { $shopsById } from '@/entities/shop'
import { CancelLastConfirm } from './cancel-last-confirm'
import { back } from '@/shared/lib/router'
import { Screen } from '@/shared/ui'

export function CancelLastPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, goBack] = useUnit([$shopsById, back])
  const shop = shopsById.get(shopId)
  return (
    <Screen title="Отмена операции" onBack={goBack}>
      {shop ? (
        <CancelLastConfirm shop={shop} onDone={goBack} />
      ) : (
        <p className="muted">Магазин не найден.</p>
      )}
    </Screen>
  )
}
