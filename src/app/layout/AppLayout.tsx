import type { ReactNode } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { LogoutButton, LogoutMenuItem } from '@/features/auth'
import { BrandMark, cx, DESKTOP_QUERY, Icon, Menu, motion, useMediaQuery } from '@/shared/ui'
import { isActive, NAVIGATION } from './navigation'
import {
  useDesktopOnlySessionIndicator,
  useFloatingEntryActionHidden,
  useHeaderAction,
  useHeaderRenderer,
  useMobileChromeHidden,
  useOwnHeader,
  useSectionTitle,
} from './routeHandle'
import styles from './AppLayout.module.css'

interface AppLayoutProps {
  primaryAction?: ReactNode
  activeSession?: ReactNode
  pendingIndicator?: { badge: ReactNode; label: ReactNode; chip: ReactNode }
}

export function AppLayout({ primaryAction, activeSession, pendingIndicator }: AppLayoutProps) {
  const title = useSectionTitle()
  const { pathname } = useLocation()
  const headerAction = useHeaderAction()
  const renderHeader = useHeaderRenderer()
  const desktopOnlySession = useDesktopOnlySessionIndicator()
  const mobileChromeHidden = useMobileChromeHidden()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const ownHeader = useOwnHeader(desktop)
  const showChrome = desktop || !mobileChromeHidden
  const floatingEntryActionHidden = useFloatingEntryActionHidden()
  const showPrimaryAction = desktop || (showChrome && !floatingEntryActionHidden)
  const header = (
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
  )

  return (
    <div
      className={cx(styles.layout, ownHeader && styles.ownHeader, motion.fadeIn)}
      data-mobile-chrome={mobileChromeHidden ? 'hidden' : undefined}
    >
      {!ownHeader && (renderHeader?.(header) ?? header)}
      <div className={styles.sidebar}>
        <div className={styles.brand}>
          <BrandMark />
        </div>
        {primaryAction && showPrimaryAction && <div className={styles.action}>{primaryAction}</div>}
        {showChrome && (
          <nav className={styles.nav} aria-label="Principal">
            {NAVIGATION.map((item) => {
              const indicator = item.to === '/' ? pendingIndicator : undefined
              return (
                <div key={item.to} className={cx(styles.navItem, indicator && styles.withChip)}>
                  <Link
                    to={item.to}
                    className={styles.navLink}
                    aria-current={isActive(item, pathname) ? 'page' : undefined}
                  >
                    <span className={styles.navIcon}>
                      <Icon name={item.icon} />
                      {indicator?.badge}
                    </span>
                    {item.label}
                    {indicator?.label}
                  </Link>
                  {indicator?.chip}
                </div>
              )
            })}
          </nav>
        )}
        {activeSession && (
          <div className={cx(styles.session, desktopOnlySession && styles.desktopOnly)}>
            {activeSession}
          </div>
        )}
        <div className={styles.logout}>
          <LogoutButton />
        </div>
      </div>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
