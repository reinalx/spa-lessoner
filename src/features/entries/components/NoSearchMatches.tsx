import { EmptyState } from '@/shared/ui'
import styles from './NoMatchingEntries.module.css'

interface NoSearchMatchesProps {
  query: string
  onClearFilters?: () => void
}

export function NoSearchMatches({ query, onClearFilters }: NoSearchMatchesProps) {
  return (
    <EmptyState
      className={styles.noMatching}
      tone="neutral"
      icon="search"
      title={`Nada coincide con «${query}»`}
      description="Revisa lo que has escrito o prueba con otra palabra."
      action={
        onClearFilters && (
          <button type="button" className={styles.clear} onClick={onClearFilters}>
            Quitar filtros
          </button>
        )
      }
    />
  )
}
