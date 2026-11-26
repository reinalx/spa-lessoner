import { useEffect, useRef } from 'react'
import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { takeFocusRequest, useEntrySearch } from '../model/entrySearchStore'
import { EntrySearchField } from './EntrySearchField'
import styles from './EntrySearchButton.module.css'

export function EntrySearchButton() {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  return desktop ? <EntrySearchField /> : <OpenSearchButton />
}

function OpenSearchButton() {
  const { openSearch } = useEntrySearch()
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (takeFocusRequest('button')) ref.current?.focus()
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      className={styles.button}
      aria-label="Buscar"
      onClick={openSearch}
    >
      <Icon name="search" size={22} />
    </button>
  )
}
