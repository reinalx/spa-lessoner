import { useState } from 'react'
import { cx, Icon } from '@/shared/ui'
import type { TagRow } from '../model/errorsByTagView'
import swap from './swap.module.css'
import styles from './TagRanking.module.css'
import { TagRankingRow } from './TagRankingRow'

const ROWS_BEFORE_FOLD = 6

interface TagRankingProps {
  rows: readonly TagRow[]
  hint: string
  desktop: boolean
  onOpen: (tagIds: string[]) => void
}

export function TagRanking({ rows, hint, desktop, onOpen }: TagRankingProps) {
  const [unfolded, setUnfolded] = useState(false)
  const folds = !desktop && rows.length > ROWS_BEFORE_FOLD
  const row = (tag: TagRow) => <TagRankingRow key={tag.key} tag={tag} onOpen={onOpen} />

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Todas las etiquetas</h3>
        <span className={styles.hint}>{hint}</span>
      </div>
      {(folds ? rows.slice(0, ROWS_BEFORE_FOLD) : rows).map(row)}
      {folds && unfolded && (
        <div className={swap.swap}>{rows.slice(ROWS_BEFORE_FOLD).map(row)}</div>
      )}
      {folds && (
        <button
          type="button"
          aria-expanded={unfolded}
          className={cx(styles.more, unfolded && styles.unfolded)}
          onClick={() => {
            setUnfolded(!unfolded)
          }}
        >
          {unfolded ? 'Ver menos' : `Ver las ${String(rows.length)} etiquetas`}
          <Icon name="chevronDown" size={18} strokeWidth={2.2} />
        </button>
      )}
      {!desktop && !folds && <div className={styles.end} />}
    </div>
  )
}
