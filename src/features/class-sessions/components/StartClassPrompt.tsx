import { useState } from 'react'
import { cx, Icon } from '@/shared/ui'
import { StartClassSheet } from './StartClassSheet'
import styles from './ClassSessionIndicator.module.css'

export function StartClassPrompt() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className={cx(styles.band, styles.prompt)}
        onClick={() => {
          setOpen(true)
        }}
      >
        <span className={styles.promptIcon}>
          <Icon name="add" size={20} strokeWidth={2.4} />
        </span>
        <span className={styles.text}>
          <span className={styles.headline}>Empezar clase</span>
          <span className={cx(styles.subtitle, styles.mobileOnly)}>
            Lo que apuntes quedará agrupado en ella
          </span>
          <span className={cx(styles.subtitle, styles.desktopOnly)}>
            Agrupa lo que apuntes en ella
          </span>
        </span>
      </button>
      <StartClassSheet
        open={open}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
