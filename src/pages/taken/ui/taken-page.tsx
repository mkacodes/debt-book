import { useUnit } from 'effector-react'
import { RecordOperation } from '@/features/record-operation'
import { back } from '@/shared/lib/router'

export function TakenPage({ personId }: { readonly personId: string }) {
  const goBack = useUnit(back)
  return <RecordOperation type="taken" personId={personId} onBack={goBack} onDone={goBack} />
}
