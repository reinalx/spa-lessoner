import { useId, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cx, Icon, originState } from '@/shared/ui'
import styles from './progress.module.css'

interface SectionProps {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}

export function Section({ title, aside, className, children }: SectionProps) {
  const id = useId()

  return (
    <section aria-labelledby={id} className={cx(styles.section, className)}>
      <div className={styles.head}>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function SectionFooter({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} state={originState('fromTests')} className={cx(styles.row, styles.footer)}>
      {children}
      <Icon name="chevron" size={18} />
    </Link>
  )
}
