import type { IconName } from '@/shared/ui'

export interface NavigationItem {
  to: string
  label: string
  icon: IconName
}

export const NAVIGATION: readonly NavigationItem[] = [
  { to: '/', label: 'Registros', icon: 'entries' },
  { to: '/clases', label: 'Clases', icon: 'classes' },
  { to: '/metricas', label: 'Métricas', icon: 'metrics' },
  { to: '/etiquetas', label: 'Etiquetas', icon: 'tag' },
]
