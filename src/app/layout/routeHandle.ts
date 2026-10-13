import { useMatches } from 'react-router'

export interface RouteHandle {
  title: string
}

export function useSectionTitle(): string | undefined {
  const handles = useMatches().map((match) => match.handle as RouteHandle | undefined)
  return handles.findLast((handle) => handle?.title !== undefined)?.title
}
