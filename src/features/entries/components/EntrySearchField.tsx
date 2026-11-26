import { useRef } from 'react'
import { useSearchShortcut } from '../hooks/useSearchShortcut'
import { useEntrySearch } from '../model/entrySearchStore'
import { SearchField } from './SearchField'

export function EntrySearchField() {
  const { text, setText } = useEntrySearch()
  const inputRef = useRef<HTMLInputElement>(null)
  useSearchShortcut(inputRef)

  return <SearchField variant="desktop" value={text} onChange={setText} inputRef={inputRef} />
}
