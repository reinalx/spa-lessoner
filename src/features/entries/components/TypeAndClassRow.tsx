import type { ReactNode } from 'react'
import type { EntryType } from '../api/entriesApi'
import { EntryTypeHint } from './EntryTypeHint'
import { EntryTypeSelector } from './EntryTypeSelector'
import styles from './TypeAndClassRow.module.css'

interface TypeAndClassRowProps {
  type: EntryType
  onChangeType: (type: EntryType) => void
  classField?: ReactNode
  layout: 'sheet' | 'dialog'
  disabled?: boolean
}

export function TypeAndClassRow({
  type,
  onChangeType,
  classField,
  layout,
  disabled,
}: TypeAndClassRowProps) {
  const hint = type === 'IMPROVEMENT' && <EntryTypeHint className={styles.hint} />

  if (layout === 'sheet') {
    return (
      <>
        <EntryTypeSelector value={type} onChange={onChangeType} size="large" disabled={disabled} />
        {hint}
        {classField}
      </>
    )
  }

  return (
    <>
      <div className={styles.row}>
        {Boolean(classField) && <div className={styles.classField}>{classField}</div>}
        <div className={styles.type}>
          <EntryTypeSelector
            value={type}
            onChange={onChangeType}
            size="compact"
            disabled={disabled}
          />
        </div>
      </div>
      {hint}
    </>
  )
}
