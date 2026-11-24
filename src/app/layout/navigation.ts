import { matchPath } from 'react-router'
import type { IconName } from '@/shared/ui'

export interface NavigationItem {
  to: string
  label: string
  icon: IconName
  alsoActiveOn?: readonly string[]
}

export const NAVIGATION: readonly NavigationItem[] = [
  { to: '/', label: 'Registros', icon: 'entries', alsoActiveOn: ['/entradas/*', '/pendientes'] },
  { to: '/clases', label: 'Clases', icon: 'classes' },
  { to: '/metricas', label: 'Métricas', icon: 'metrics' },
  { to: '/etiquetas', label: 'Etiquetas', icon: 'tag' },
]

export function isActive(item: NavigationItem, pathname: string): boolean {
  return [item.to, ...(item.alsoActiveOn ?? [])].some((path) =>
    matchPath({ path, end: path === '/' }, pathname),
  )
}
