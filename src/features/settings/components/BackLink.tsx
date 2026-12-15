import type { ComponentProps, MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { cx } from '@/shared/ui'
import { cameFrom, type Origin } from '../model/origin'
import styles from './BackLink.module.css'

interface BackLinkProps extends Omit<
  ComponentProps<typeof Link>,
  'to' | 'state' | 'onClick' | 'className'
> {
  to: string
  origin: Origin
  variant: 'icon' | 'text'
}

export function BackLink({ to, origin, variant, ...props }: BackLinkProps) {
  const navigate = useNavigate()
  const state: unknown = useLocation().state

  const goBack = (event: MouseEvent<HTMLAnchorElement>) => {
    const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey)
    if (!plainClick) return
    event.preventDefault()
    if (cameFrom(state, origin)) void navigate(-1)
    else void navigate(to, { replace: true })
  }

  return <Link {...props} to={to} onClick={goBack} className={cx(styles.back, styles[variant])} />
}
