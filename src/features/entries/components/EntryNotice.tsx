import { cx, Icon, motion, type IconName } from '@/shared/ui'
import type { CaptureNotice } from '../hooks/useEntryCapture'
import styles from './EntryNotice.module.css'

interface Presentation {
  tone: 'success' | 'error'
  role: 'status' | 'alert'
  icon: IconName
  text: string
}

const PRESENTATIONS = {
  saved: {
    tone: 'success',
    role: 'status',
    icon: 'check',
    text: 'Guardada. Ya puedes apuntar la siguiente.',
  },
  offline: {
    tone: 'error',
    role: 'alert',
    icon: 'offline',
    text: 'Sin conexión. La entrada no se ha guardado, pero lo que has escrito sigue aquí.',
  },
  unexpected: {
    tone: 'error',
    role: 'alert',
    icon: 'alert',
    text: 'No se ha podido guardar. Inténtalo de nuevo.',
  },
} satisfies Record<CaptureNotice, Presentation>

export function EntryNotice({ notice }: { notice: CaptureNotice }) {
  const { tone, role, icon, text } = PRESENTATIONS[notice]
  return (
    <div role={role} className={cx(styles.notice, styles[tone], motion.rise)}>
      <Icon name={icon} size={20} />
      <span>{text}</span>
    </div>
  )
}
