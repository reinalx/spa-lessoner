import { Link, matchPath, useLocation } from 'react-router'
import { Icon } from '@/shared/ui'
import { originState } from '../model/origin'
import { SETTINGS_PATH } from '../paths'
import styles from './SettingsNavLink.module.css'

export function SettingsNavLink() {
  const { pathname } = useLocation()
  const current = matchPath(`${SETTINGS_PATH}/*`, pathname) !== null

  return (
    <Link
      to={SETTINGS_PATH}
      state={originState('fromApp')}
      className={styles.link}
      aria-current={current ? 'page' : undefined}
    >
      <Icon name="settings" size={18} />
      Ajustes
    </Link>
  )
}
