import { useState } from 'react'
import { Button, cx, DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { StartClassSheet } from './StartClassSheet'
import styles from './StartClassButton.module.css'

export function StartClassButton({ on }: { on: 'desktop' | 'mobile' }) {
  const { data: session, isPending } = useActiveClassSession()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [open, setOpen] = useState(false)
  if (isPending || session || desktop !== (on === 'desktop')) return null

  return (
    <>
      <Button
        variant="secondary"
        className={cx(styles.button, styles[on])}
        icon={<Icon name="classes" size={on === 'desktop' ? 18 : 20} />}
        onClick={() => {
          setOpen(true)
        }}
      >
        Empezar clase
      </Button>
      <StartClassSheet
        open={open}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
