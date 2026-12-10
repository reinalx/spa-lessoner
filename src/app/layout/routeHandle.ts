import type { ReactNode } from 'react'
import { useMatches } from 'react-router'

export interface RouteHandle {
  title: string
  headerAction?: ReactNode
  renderHeader?: (header: ReactNode) => ReactNode
  ownHeader?: boolean | 'desktop'
  sessionIndicator?: 'desktop'
  mobileChrome?: 'hidden'
  floatingEntryAction?: 'hidden'
}

export function useSectionTitle(): string | undefined {
  const handles = useMatches().map((match) => match.handle as RouteHandle | undefined)
  return handles.findLast((handle) => handle?.title !== undefined)?.title
}

export function useHeaderAction(): ReactNode {
  const handles = useMatches().map((match) => match.handle as RouteHandle | undefined)
  return handles.findLast((handle) => handle?.headerAction !== undefined)?.headerAction
}

export function useHeaderRenderer(): ((header: ReactNode) => ReactNode) | undefined {
  const handles = useMatches().map((match) => match.handle as RouteHandle | undefined)
  return handles.findLast((handle) => handle?.renderHeader !== undefined)?.renderHeader
}

export function useOwnHeader(desktop: boolean): boolean {
  return useMatches().some((match) => {
    const ownHeader = (match.handle as RouteHandle | undefined)?.ownHeader
    return ownHeader === true || (ownHeader === 'desktop' && desktop)
  })
}

export function useDesktopOnlySessionIndicator(): boolean {
  return useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.sessionIndicator === 'desktop',
  )
}

export function useMobileChromeHidden(): boolean {
  return useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.mobileChrome === 'hidden',
  )
}

export function useFloatingEntryActionHidden(): boolean {
  return useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.floatingEntryAction === 'hidden',
  )
}
