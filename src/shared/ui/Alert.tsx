import type { ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import { motion } from './motion'
import styles from './Alert.module.css'

interface AlertProps {
  icon: 'alert' | 'offline'
  children: ReactNode
}

export function Alert({ icon, children }: AlertProps) {
  return (
    <div role="alert" className={cx(styles.alert, motion.rise)}>
      <Icon name={icon} size={20} />
      <span>{children}</span>
    </div>
  )
}
