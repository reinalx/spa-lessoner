import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { entryDetailPath } from '../paths'

const OWN_ACTIONS = 'a, button, [role="menu"]'

export function useOpenEntryDetail(entryId: string) {
  const navigate = useNavigate()

  return (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element
    if (!event.currentTarget.contains(target) || target.closest(OWN_ACTIONS)) return
    if (window.getSelection()?.toString()) return
    void navigate(entryDetailPath(entryId))
  }
}
