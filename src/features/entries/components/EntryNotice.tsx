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
  classInProgress: {
    tone: 'error',
    role: 'alert',
    icon: 'alert',
    text: 'Ha empezado una clase. La entrada se guardará en ella.',
  },
  classNotFound: {
    tone: 'error',
    role: 'alert',
    icon: 'alert',
    text: 'Esa clase ya no existe. Elige otra.',
  },
} satisfies Record<CaptureNotice, Presentation>

interface EntryNoticeProps {
  notice: CaptureNotice
  savedText?: string | null
}

export function EntryNotice({ notice, savedText }: EntryNoticeProps) {
  const { tone, role, icon, text } = PRESENTATIONS[notice]
  return (
    <div role={role} className={cx(styles.notice, styles[tone], motion.rise)}>
      <Icon name={icon} size={20} />
      <span>{notice === 'saved' && savedText ? savedText : text}</span>
    </div>
  )
}
