import { useNavigate } from 'react-router'
import { Icon, MenuItem } from '@/shared/ui'
import { originState } from '../model/origin'
import { SETTINGS_PATH } from '../paths'

export function SettingsMenuItem({ close }: { close: () => void }) {
  const navigate = useNavigate()

  return (
    <MenuItem
      icon={<Icon name="settings" />}
      label="Ajustes"
      compact
      onClick={() => {
        close()
        void navigate(SETTINGS_PATH, { state: originState('fromApp') })
      }}
    />
  )
}
