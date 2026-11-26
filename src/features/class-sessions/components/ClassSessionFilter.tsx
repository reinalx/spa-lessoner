import { useEffect, useId, useState } from 'react'
import {
  NO_CLASS_SESSION,
  type ClassFilterProps,
  type ClassFilterValueProps,
} from '@/features/entries'
import { Icon } from '@/shared/ui'
import { useClassSessionLabel } from '../hooks/useClassSessionLabel'
import { displayTitle } from '../model/classSession'
import { ClassSessionOptions } from './ClassSessionOptions'
import styles from './ClassSessionFilter.module.css'

const ALL_CLASSES = 'Todas las clases'
const NO_CLASS = 'Sin clase'

function useClassFilterLabel(value: string | null): ReturnType<typeof useClassSessionLabel> & {
  text: string
} {
  const id = value === null || value === NO_CLASS_SESSION ? null : value
  const label = useClassSessionLabel(id)
  if (value === null) return { ...label, text: ALL_CLASSES }
  if (value === NO_CLASS_SESSION) return { ...label, text: NO_CLASS }
  return { ...label, text: label.session ? displayTitle(label.session) : 'Clase' }
}

export function ClassFilterOptions({ value, onChange }: ClassFilterProps) {
  return (
    <ClassSessionOptions
      label="Clase"
      value={value === null ? undefined : value === NO_CLASS_SESSION ? null : value}
      onSelect={(id) => {
        onChange(id ?? NO_CLASS_SESSION)
      }}
      allOption={{
        selected: value === null,
        onSelect: () => {
          onChange(null)
        },
      }}
    />
  )
}

export function ClassFilterField({ value, onChange }: ClassFilterProps) {
  const [open, setOpen] = useState(false)
  const label = useClassFilterLabel(value)
  const listId = useId()

  return (
    <div className={styles.field}>
      <button
        type="button"
        role="combobox"
        aria-label={`Clase: ${label.text}`}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-haspopup="listbox"
        className={styles.combobox}
        onClick={() => {
          setOpen((current) => !current)
        }}
      >
        <span className={styles.value}>{label.text}</span>
        <span className={styles.chevron} aria-hidden="true">
          <Icon name="chevron" size={18} />
        </span>
      </button>
      {open && (
        <div id={listId} className={styles.list}>
          <ClassFilterOptions
            value={value}
            onChange={(next) => {
              onChange(next)
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}

export function ClassFilterValue({ value, onMissing }: ClassFilterValueProps) {
  const label = useClassFilterLabel(value)

  useEffect(() => {
    if (label.missing) onMissing()
  }, [label.missing, onMissing])

  return <>{label.text}</>
}
