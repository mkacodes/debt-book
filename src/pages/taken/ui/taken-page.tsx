import { useUnit } from 'effector-react'
import { $shopsById } from '@/entities/shop'
import { TakenForm } from './taken-form'
import { back } from '@/shared/lib/router'
import { Screen } from '@/shared/ui'

export function TakenPage({ shopId }: { readonly shopId: string }) {
  const [shopsById, goBack] = useUnit([$shopsById, back])
  return (
    <Screen title="Взял товар" subtitle={shopsById.get(shopId)?.name} onBack={goBack}>
      <TakenForm shopId={shopId} onDone={goBack} />
    </Screen>
  )
}
