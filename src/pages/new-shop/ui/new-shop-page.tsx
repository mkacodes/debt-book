import { useUnit } from 'effector-react'
import { CreateShopForm } from './create-shop-form'
import { back, replace } from '@/shared/lib/router'
import { Screen } from '@/shared/ui'

export function NewShopPage({ initialName }: { readonly initialName?: string | undefined }) {
  const [goBack, replaceRoute] = useUnit([back, replace])
  return (
    <Screen title="Новый магазин" onBack={goBack}>
      <CreateShopForm
        initialName={initialName}
        onCreated={(shop) => replaceRoute({ name: 'shop', shopId: shop.id })}
      />
    </Screen>
  )
}
