import type { IconName } from '@/shared/ui'
import { TAGS_SETTINGS_PATH } from '../paths'

export interface SettingsItem {
  to: string
  label: string
  description: string
  icon: IconName
}

export interface SettingsSection {
  title: string
  items: readonly SettingsItem[]
}

export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  {
    title: 'Registros',
    items: [
      {
        to: TAGS_SETTINGS_PATH,
        label: 'Etiquetas',
        description: 'Crea, renombra y elimina tus etiquetas',
        icon: 'tag',
      },
    ],
  },
]
