import { useState, type ReactNode } from 'react'
import { DESKTOP_QUERY, Icon, Menu, MenuItem, useMediaQuery } from '@/shared/ui'
import { useNow } from '../hooks/useNow'
import { displayTitle, type ClassSession } from '../model/classSession'
import { describeStartedLine, formatElapsed } from '../model/time'
import { BackButton } from './BackButton'
import { EditClassSessionSheet } from './EditClassSessionSheet'
import styles from './ActiveClassHeader.module.css'

const REFRESH_INTERVAL = 30_000

interface ActiveClassHeaderProps {
  session: ClassSession
  counters: ReactNode
  actions?: ReactNode
  accountMenu?: (close: () => void) => ReactNode
}

export function ActiveClassHeader({
  session,
  counters,
  actions,
  accountMenu,
}: ActiveClassHeaderProps) {
  const now = useNow(REFRESH_INTERVAL)
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [editing, setEditing] = useState(false)

  return (
    <header className={styles.header}>
      <BackButton className={styles.back} />
      <h1 className={styles.title}>{displayTitle(session)}</h1>
      <div className={styles.actions}>
        {actions}
        <Menu label="Más opciones" icon={<Icon name="more" strokeWidth={3} />}>
          {(close) => (
            <>
              <MenuItem
                icon={<Icon name="edit" />}
                label="Editar título y nota"
                onClick={() => {
                  close()
                  setEditing(true)
                }}
              />
              {!desktop && accountMenu?.(close)}
            </>
          )}
        </Menu>
      </div>
      <div className={styles.details}>
        <span className={styles.live}>
          <span className={styles.liveDot} aria-hidden="true" />
          {`En curso · ${formatElapsed(session.startedAt, now)}`}
        </span>
        <span>{describeStartedLine(session.startedAt, now)}</span>
        {session.note && <span className={styles.note}>{session.note}</span>}
      </div>
      <div className={styles.counters}>{counters}</div>
      <EditClassSessionSheet
        session={session}
        open={editing}
        onClose={() => {
          setEditing(false)
        }}
      />
    </header>
  )
}
