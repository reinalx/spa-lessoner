import { cx, Icon, motion, type IconName } from '@/shared/ui'
import { formatCountdown, formatMinutes } from '../model/countdown'
import styles from './LoginNotice.module.css'

export type Notice =
  | { kind: 'invalid' | 'offline' | 'unexpected' | 'loggedOut' | 'expired' }
  | { kind: 'locked'; minutes: number }

interface Presentation {
  tone: 'error' | 'success' | 'pending'
  role: 'alert' | 'status'
  icon: IconName
  text: string
}

const PRESENTATIONS = {
  invalid: {
    tone: 'error',
    role: 'alert',
    icon: 'alert',
    text: 'Usuario o contraseña incorrectos.',
  },
  offline: {
    tone: 'error',
    role: 'alert',
    icon: 'offline',
    text: 'No hay conexión. Comprueba tu red y vuelve a intentarlo.',
  },
  unexpected: {
    tone: 'error',
    role: 'alert',
    icon: 'alert',
    text: 'No se ha podido entrar. Inténtalo de nuevo.',
  },
  loggedOut: {
    tone: 'success',
    role: 'status',
    icon: 'check',
    text: 'Has cerrado sesión en este dispositivo.',
  },
  expired: {
    tone: 'pending',
    role: 'status',
    icon: 'clock',
    text: 'Tu sesión ha caducado. Vuelve a entrar para seguir.',
  },
} satisfies Record<Exclude<Notice['kind'], 'locked'>, Presentation>

interface LoginNoticeProps {
  notice: Notice
  secondsLeft: number
}

export function LoginNotice({ notice, secondsLeft }: LoginNoticeProps) {
  if (notice.kind === 'locked') {
    return <LockedNotice minutes={notice.minutes} secondsLeft={secondsLeft} />
  }

  const { tone, role, icon, text } = PRESENTATIONS[notice.kind]
  return (
    <div role={role} className={cx(styles.notice, styles[tone], motion.rise)}>
      <Icon name={icon} size={20} />
      <span>{text}</span>
    </div>
  )
}

function LockedNotice({ minutes, secondsLeft }: { minutes: number; secondsLeft: number }) {
  const remaining = 'Has fallado 5 veces seguidas. Podrás volver a intentarlo en'

  return (
    <div role="alert" className={cx(styles.locked, motion.rise)}>
      <span className={styles.lockIcon} aria-hidden="true">
        <Icon name="lock" size={18} strokeWidth={2.2} />
      </span>
      <span className={styles.lockText}>
        <span className={styles.lockTitle}>Acceso bloqueado {formatMinutes(minutes)}</span>
        <span aria-hidden="true" className={styles.lockDetail}>
          {remaining} <b className={styles.countdown}>{formatCountdown(secondsLeft)}</b>.
        </span>
        <span className="visually-hidden">
          {remaining} {formatMinutes(Math.ceil(secondsLeft / 60))}.
        </span>
      </span>
    </div>
  )
}
