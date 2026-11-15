import { useState, type ReactNode } from 'react'
import { cx, DESKTOP_QUERY, Icon, Menu, MenuItem, useMediaQuery } from '@/shared/ui'
import { displayTitle, type ClassSession } from '../model/classSession'
import { BackButton } from './BackButton'
import { EditClassSessionSheet } from './EditClassSessionSheet'
import styles from './ClassHeader.module.css'

interface ClassHeaderProps {
  session: ClassSession
  details: ReactNode
  counters?: ReactNode
  actions?: ReactNode
  accountMenu?: (close: () => void) => ReactNode
}

export function ClassHeader({
  session,
  details,
  counters,
  actions,
  accountMenu,
}: ClassHeaderProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [editing, setEditing] = useState(false)

  return (
    <header className={cx(styles.header, !counters && styles.withoutCounters)}>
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
        {details}
        {session.note && <ClassHeaderNote>{session.note}</ClassHeaderNote>}
      </div>
      {counters && <div className={styles.counters}>{counters}</div>}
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

export function ClassHeaderLive({ children }: { children: string }) {
  return (
    <span className={styles.live}>
      <span className={styles.liveDot} aria-hidden="true" />
      {children}
    </span>
  )
}

function ClassHeaderNote({ children }: { children: string }) {
  return <span className={styles.note}>{children}</span>
}
