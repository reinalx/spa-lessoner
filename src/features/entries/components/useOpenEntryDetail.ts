import type { MouseEvent } from 'react'
import { useMatch, useNavigate } from 'react-router'
import { ENTRY_DETAIL_PATH, entryDetailPath } from '../paths'

const OWN_ACTIONS = 'a, button, [role="menu"]'

export function useOpenEntryDetail(entryId: string) {
  const navigate = useNavigate()
  const replace = useMatch(ENTRY_DETAIL_PATH) !== null

  const open = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element
    if (!event.currentTarget.contains(target) || target.closest(OWN_ACTIONS)) return
    if (window.getSelection()?.toString()) return
    void navigate(entryDetailPath(entryId), { replace })
  }

  return { open, replace }
}
