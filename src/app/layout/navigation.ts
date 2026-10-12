import type { IconName } from '@/shared/ui'

export interface NavigationItem {
  to: string
  label: string
  icon: IconName
}

/** Main sections: bottom bar on phones, sidebar on wide screens. */
export const NAVIGATION: readonly NavigationItem[] = [
  { to: '/', label: 'Registros', icon: 'entries' },
  { to: '/clases', label: 'Clases', icon: 'classes' },
  { to: '/metricas', label: 'Métricas', icon: 'metrics' },
  { to: '/etiquetas', label: 'Etiquetas', icon: 'tag' },
]
