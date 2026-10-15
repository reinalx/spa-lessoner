import { useState } from 'react'
import { Button } from '@/shared/ui'
import type { ClassSession } from '../model/classSession'
import { FinishClassSessionDialog } from './FinishClassSessionDialog'

export function FinishClassSessionButton({ session }: { session: ClassSession }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => {
          setOpen(true)
        }}
      >
        Finalizar
      </Button>
      {open && (
        <FinishClassSessionDialog
          session={session}
          onClose={() => {
            setOpen(false)
          }}
        />
      )}
    </>
  )
}
