import { Button, Icon } from '@/shared/ui'
import styles from './NoTags.module.css'

export function NoTags({ onCreate }: { onCreate: () => void }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="tag" size={26} />
      </span>
      <h2 className={styles.title}>Aún no tienes etiquetas</h2>
      <p className={styles.description}>
        Crea una para clasificar tus entradas. También puedes crearlas al añadir una entrada.
      </p>
      <Button className={styles.create} onClick={onCreate}>
        <Icon name="add" size={18} strokeWidth={2.5} />
        Nueva etiqueta
      </Button>
    </div>
  )
}
