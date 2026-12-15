import { useId } from 'react'
import { Link } from 'react-router'
import { DESKTOP_QUERY, Icon, useMediaQuery } from '@/shared/ui'
import { BackLink } from '../components/BackLink'
import { originState } from '../model/origin'
import {
  SETTINGS_SECTIONS,
  type SettingsItem,
  type SettingsSection,
} from '../model/settingsSections'
import styles from './SettingsPage.module.css'

interface SettingsPageProps {
  sections?: readonly SettingsSection[]
}

export function SettingsPage({ sections = SETTINGS_SECTIONS }: SettingsPageProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {!desktop && (
          <BackLink to="/" origin="fromApp" variant="icon" aria-label="Volver">
            <Icon name="back" size={24} strokeWidth={2.25} />
          </BackLink>
        )}
        <h1 className={styles.title}>Ajustes</h1>
      </header>
      <div className={styles.sections}>
        {sections.map((section) => (
          <SettingsGroup key={section.title} section={section} />
        ))}
      </div>
    </div>
  )
}

function SettingsGroup({ section }: { section: SettingsSection }) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <h2 id={headingId} className={styles.sectionTitle}>
        {section.title}
      </h2>
      <ul className={styles.list}>
        {section.items.map((item) => (
          <li key={item.to}>
            <SettingsRow item={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function SettingsRow({ item }: { item: SettingsItem }) {
  return (
    <Link to={item.to} state={originState('fromSettings')} className={styles.row}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={item.icon} size={20} />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{item.label}</span>
        <span className={styles.description}>{item.description}</span>
      </span>
      <Icon name="chevron" size={18} />
    </Link>
  )
}
