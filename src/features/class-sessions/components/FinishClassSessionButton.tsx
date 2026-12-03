import { useState } from 'react'
import { Button, EXIT_MS, usePresence } from '@/shared/ui'
import type { ClassSession } from '../model/classSession'
import { FinishClassSessionDialog } from './FinishClassSessionDialog'

export function FinishClassSessionButton({ session }: { session: ClassSession }) {
  const [open, setOpen] = useState(false)
  const shown = usePresence(open, EXIT_MS.dialog)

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
      {shown && (
        <FinishClassSessionDialog
          open={open}
          session={session}
          onClose={() => {
            setOpen(false)
          }}
        />
      )}
    </>
  )
}
