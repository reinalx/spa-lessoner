import { useEffect, useRef, useState } from 'react'
import { NEW_CLASS_SESSION, type ClassFieldProps } from '@/features/entries'
import { cx, Icon } from '@/shared/ui'
import { shortDate } from '@/shared/format/shortDate'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { useClassSessionLabel } from '../hooks/useClassSessionLabel'
import { useNow } from '../hooks/useNow'
import { classSlot } from '../model/classPicker'
import { displayTitle, type ClassSession } from '../model/classSession'
import { isLoggedLate } from '../model/loggedLate'
import { formatClockTime } from '../model/time'
import { ClassSessionPicker } from './ClassSessionPicker'
import styles from './ClassSessionField.module.css'

const CLOCK_REFRESH = 60_000

export function ClassSessionField({
  value,
  onChange,
  mode,
  entry,
  disabled,
  layout = 'sheet',
}: ClassFieldProps) {
  const active = useActiveClassSession()
  const inProgress = active.data ?? null
  const now = useNow(CLOCK_REFRESH)
  const [picking, setPicking] = useState(false)
  const changeButton = useRef<HTMLButtonElement>(null)
  const own = entry?.classSessionId ?? null

  const locked = inProgress !== null
  const shown = mode === 'new' ? value : locked ? own : value
  const startsOnSave = !locked && shown === NEW_CLASS_SESSION
  const label = useClassSessionLabel((locked && mode === 'new') || startsOnSave ? null : shown)
  const session = locked && mode === 'new' ? inProgress : label.session

  useEffect(() => {
    if (!locked) return
    if (mode === 'new' && value !== null) onChange(null)
    if (mode === 'edit' && value !== own) onChange(own)
  }, [locked, mode, value, own, onChange])

  const close = () => {
    setPicking(false)
  }
  const choose = (id: string | null) => {
    onChange(id)
    close()
    changeButton.current?.focus()
  }

  const dialog = layout === 'dialog'
  const name = startsOnSave ? 'Clase nueva' : nameOf(session, shown, label.loading)
  const detail = locked ? '' : startsOnSave ? 'Empieza al guardar' : detailOf(session)
  const content = (
    <>
      {!dialog && (
        <span className={styles.icon} data-empty={session ? undefined : ''}>
          <Icon name="classes" size={14} />
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.label}>Clase</span>
        <span className={styles.name}>{name}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      {locked && mode === 'new' && <span className={styles.status}>En curso</span>}
      {locked ? (
        <span
          className={styles.lock}
          role="img"
          aria-label="No se puede cambiar mientras la clase esté en curso"
        >
          <Icon name="lock" size={18} />
        </span>
      ) : dialog ? (
        <span className={styles.chevron}>
          <Icon name="chevronDown" size={18} />
        </span>
      ) : (
        <span className={styles.change}>
          Cambiar
          <Icon name="chevron" size={18} />
        </span>
      )}
    </>
  )
  const valueClass = cx(styles.value, dialog ? styles.inline : styles.card)

  return (
    <div className={styles.field}>
      <ClassSessionPicker
        open={picking && !locked}
        value={value}
        onSelect={choose}
        onClose={close}
        returnFocusTo={changeButton}
        offerNewClass={mode === 'new'}
        anchor={
          locked ? (
            <div className={valueClass}>{content}</div>
          ) : (
            <button
              ref={changeButton}
              type="button"
              className={valueClass}
              aria-label={`Cambiar la clase, ahora: ${startsOnSave ? 'Clase nueva' : nameOf(session, shown, false)}`}
              aria-haspopup="listbox"
              aria-expanded={picking}
              disabled={disabled || active.isPending}
              onClick={() => {
                setPicking(true)
              }}
            >
              {content}
            </button>
          )
        }
      />
      <p className={styles.note} aria-live="polite">
        {noteOf({ locked, mode, value, session, entry, now })}
      </p>
    </div>
  )
}

function nameOf(session: ClassSession | undefined, id: string | null, loading: boolean): string {
  if (session) return displayTitle(session)
  if (id === null) return 'Sin clase'
  return loading ? 'Cargando…' : 'Clase'
}

function detailOf(session: ClassSession | undefined): string {
  return session ? classSlot(session) : ''
}

interface NoteInput {
  locked: boolean
  mode: ClassFieldProps['mode']
  value: string | null
  session: ClassSession | undefined
  entry: ClassFieldProps['entry']
  now: number
}

function noteOf({ locked, mode, value, session, entry, now }: NoteInput): string | null {
  if (locked) {
    return mode === 'new'
      ? 'Mientras la clase esté en curso, lo que apuntes se guarda en ella.'
      : 'Podrás cambiar la clase de esta entrada cuando termine la que está en curso.'
  }
  if (value === null || !session) return null
  if (mode === 'new') {
    return `Se apuntará hoy a las ${formatClockTime(now)}, después de que terminara la clase. Aparecerá marcada así en ella.`
  }
  if (entry && value !== entry.classSessionId && isLoggedLate(entry.occurredAt, session)) {
    const date = `${shortDate(new Date(entry.occurredAt))} a las ${formatClockTime(entry.occurredAt)}`
    return `Conserva su fecha, ${date}, posterior a esa clase. Aparecerá como apuntada después.`
  }
  return null
}
