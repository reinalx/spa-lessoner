import type { ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router'
import { BrandMark, Icon } from '@/shared/ui'
import { NAVIGATION } from './navigation'
import styles from './AppLayout.module.css'

interface AppLayoutProps {
  /** The main action ("add entry"): floating button on phones, top of the sidebar on wide screens. */
  primaryAction?: ReactNode
  /** The active class indicator: banner on top on phones, bottom of the sidebar on wide screens. */
  activeSession?: ReactNode
}

export function AppLayout({ primaryAction, activeSession }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.sidebar} aria-hidden="true" />
      <div className={styles.brand}>
        <BrandMark />
      </div>
      {primaryAction && <div className={styles.action}>{primaryAction}</div>}
      <nav className={styles.nav} aria-label="Principal">
        {NAVIGATION.map((item) => (
          <NavLink key={item.to} to={item.to} end className={styles.navLink}>
            <span className={styles.navIcon}>
              <Icon name={item.icon} />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      {activeSession && <div className={styles.session}>{activeSession}</div>}
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
