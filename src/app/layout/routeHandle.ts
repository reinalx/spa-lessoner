import { useMatches } from 'react-router'

export interface RouteHandle {
  title: string
  ownHeader?: boolean
  sessionIndicator?: 'desktop'
}

export function useSectionTitle(): string | undefined {
  const handles = useMatches().map((match) => match.handle as RouteHandle | undefined)
  return handles.findLast((handle) => handle?.title !== undefined)?.title
}

export function useOwnHeader(): boolean {
  return useMatches().some((match) => (match.handle as RouteHandle | undefined)?.ownHeader === true)
}

export function useDesktopOnlySessionIndicator(): boolean {
  return useMatches().some(
    (match) => (match.handle as RouteHandle | undefined)?.sessionIndicator === 'desktop',
  )
}
