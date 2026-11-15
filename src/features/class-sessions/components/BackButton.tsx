import { useLocation, useNavigate } from 'react-router'
import { cx, Icon } from '@/shared/ui'
import { CLASSES_PATH } from '../paths'
import styles from './BackButton.module.css'

export function BackButton({ className }: { className?: string }) {
  const navigate = useNavigate()
  const location = useLocation()

  const goBack = () => {
    if (location.key === 'default') void navigate(CLASSES_PATH)
    else void navigate(-1)
  }

  return (
    <button type="button" className={cx(styles.back, className)} onClick={goBack}>
      <Icon name="back" />
      <span className={styles.text}>Volver</span>
    </button>
  )
}
