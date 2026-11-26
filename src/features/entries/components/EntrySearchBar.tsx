import { useState, type ReactNode } from 'react'
import { Icon } from '@/shared/ui'
import { takeFocusRequest, useEntrySearch } from '../model/entrySearchStore'
import { SearchField } from './SearchField'
import styles from './EntrySearchBar.module.css'

export function EntrySearchBar({ filtersAction }: { filtersAction: ReactNode }) {
  const { text, setText, closeSearch } = useEntrySearch()
  const [focusOnMount] = useState(() => takeFocusRequest('field'))

  return (
    <div role="search" className={styles.bar}>
      <button
        type="button"
        className={styles.back}
        aria-label="Salir de la búsqueda"
        onClick={closeSearch}
      >
        <Icon name="back" size={22} />
      </button>
      <SearchField variant="mobile" value={text} onChange={setText} autoFocus={focusOnMount} />
      {filtersAction}
    </div>
  )
}
