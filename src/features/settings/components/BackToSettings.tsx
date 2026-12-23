import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { SETTINGS_PATH } from '../paths'
import { BackLink } from '@/shared/ui'

export function BackToSettings() {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <BackLink
      to={SETTINGS_PATH}
      origin="fromSettings"
      variant={desktop ? 'text' : 'icon'}
      aria-label={desktop ? undefined : 'Volver a Ajustes'}
    >
      <Icon name="back" size={desktop ? 18 : 24} strokeWidth={2.25} />
      {desktop && 'Ajustes'}
    </BackLink>
  )
}
