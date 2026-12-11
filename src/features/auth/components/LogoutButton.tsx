import { Icon } from '@/shared/ui'
import { useLogOut } from '../hooks/useLogOut'
import styles from './LogoutButton.module.css'

export function LogoutButton() {
  const logOut = useLogOut()

  return (
    <button
      type="button"
      className={styles.button}
      aria-disabled={logOut.isPending || undefined}
      onClick={() => {
        if (!logOut.isPending) logOut.mutate()
      }}
    >
      <Icon name="logout" size={18} />
      Cerrar sesión
    </button>
  )
}
