import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { LogoutButton, LogoutMenuItem } from '@/features/auth'
import { BrandMark, cx, Icon, Menu, motion } from '@/shared/ui'
import { isActive, NAVIGATION } from './navigation'
import {
  useDesktopOnlySessionIndicator,
  useHeaderAction,
  useOwnHeader,
  useSectionTitle,
} from './routeHandle'
import styles from './AppLayout.module.css'

interface AppLayoutProps {
  primaryAction?: ReactNode
  activeSession?: ReactNode
}

export function AppLayout({ primaryAction, activeSession }: AppLayoutProps) {
  const title = useSectionTitle()
  const { pathname } = useLocation()
  const ownHeader = useOwnHeader()
  const headerAction = useHeaderAction()
  const desktopOnlySession = useDesktopOnlySessionIndicator()

  return (
    <div className={cx(styles.layout, ownHeader && styles.ownHeader, motion.fadeIn)}>
      <div className={styles.sidebar} aria-hidden="true" />
      <div className={styles.brand}>
        <BrandMark />
      </div>
      {!ownHeader && (
        <header className={styles.topbar}>
          <h1 className={styles.title}>{title}</h1>
          <div className={styles.actions}>
            {headerAction}
            <div className={styles.more}>
              <Menu label="Más opciones" icon={<Icon name="more" strokeWidth={3} />}>
                {(close) => <LogoutMenuItem onFailure={close} />}
              </Menu>
            </div>
          </div>
        </header>
      )}
      {primaryAction && <div className={styles.action}>{primaryAction}</div>}
      <nav className={styles.nav} aria-label="Principal">
        {NAVIGATION.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={styles.navLink}
            aria-current={isActive(item, pathname) ? 'page' : undefined}
          >
            <span className={styles.navIcon}>
              <Icon name={item.icon} />
            </span>
            {item.label}
          </Link>
        ))}
      </nav>
      {activeSession && (
        <div className={cx(styles.session, desktopOnlySession && styles.desktopOnly)}>
          {activeSession}
        </div>
      )}
      <div className={styles.logout}>
        <LogoutButton />
      </div>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
