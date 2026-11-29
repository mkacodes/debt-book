import { useUnit } from 'effector-react'
import { $toast } from '../lib/toast'

export function ToastView() {
  const toast = useUnit($toast)
  if (!toast) return null
  return (
    <div className={`toast toast--${toast.kind}`} role="status" key={toast.id}>
      {toast.text}
    </div>
  )
}
