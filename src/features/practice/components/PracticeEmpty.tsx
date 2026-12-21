import type { ReactNode } from 'react'
import { EmptyState } from '@/shared/ui'

export function PracticeEmpty({ action }: { action?: ReactNode }) {
  return (
    <EmptyState
      icon="practice"
      title="Aún no hay nada que repasar"
      description="Tus repasos salen de los errores y mejoras que registras. Apunta el primero y podrás practicarlo aquí."
      action={action}
    />
  )
}
