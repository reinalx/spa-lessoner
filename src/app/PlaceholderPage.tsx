import styles from './PlaceholderPage.module.css'

export function PlaceholderPage({ description }: { description: string }) {
  return (
    <section className={styles.page} aria-labelledby="not-available">
      <h2 id="not-available" className={styles.title}>
        Todavía no está disponible
      </h2>
      <p className={styles.description}>{description}</p>
    </section>
  )
}
