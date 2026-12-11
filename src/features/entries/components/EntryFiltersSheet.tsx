import { useId, useState, type ReactNode } from 'react'
import { useTags } from '@/features/tags'
import { ChipToggle, SegmentedControl, Sheet, Switch } from '@/shared/ui'
import { useEntryCount } from '../hooks/useEntryCount'
import { useEntryList } from '../hooks/useEntryList'
import { useEntryCriteria } from '../hooks/useEntryCriteria'
import type { EntryType } from '../api/entriesApi'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import {
  ENTRY_TYPE_LABELS,
  PERIOD_CHOICE_LABELS,
  TAGS_HELP,
  seeEntriesLabel,
  tagChoices,
} from '../model/entryFilterLabels'
import {
  NO_FILTERS,
  PERIOD_CHOICES,
  activeFilters,
  periodFor,
  type EntryFilters,
  type PeriodFilter,
} from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { CustomRange } from './CustomRange'
import styles from './EntryFiltersSheet.module.css'

type TypeOption = EntryType | 'ALL'

const TYPE_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ERROR', label: ENTRY_TYPE_LABELS.ERROR, color: 'var(--color-error)' },
  { value: 'IMPROVEMENT', label: ENTRY_TYPE_LABELS.IMPROVEMENT, color: 'var(--color-improvement)' },
] as const satisfies readonly { value: TypeOption; label: string; color?: string }[]

interface EntryFiltersSheetProps {
  open?: boolean
  classFilter: ClassFilterSlot
  onClose: () => void
}

export function EntryFiltersSheet({ open = true, classFilter, onClose }: EntryFiltersSheetProps) {
  const { filters, apply } = useEntryFilters()
  const [draft, setDraft] = useState(filters)
  const count = useDraftCount(filters, draft)
  const update = (changes: Partial<EntryFilters>) => {
    setDraft((current) => ({ ...current, ...changes }))
  }

  return (
    <Sheet
      open={open}
      size="tall"
      title="Filtros"
      closeLabel="Cerrar sin aplicar"
      onClose={onClose}
      headerAside={
        activeFilters(draft).length > 0 && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              setDraft(NO_FILTERS)
            }}
          >
            Quitar filtros
          </button>
        )
      }
      footer={
        <button
          type="button"
          className={styles.apply}
          onClick={() => {
            apply(draft)
            onClose()
          }}
        >
          {count === undefined ? 'Ver entradas' : seeEntriesLabel(count)}
        </button>
      }
    >
      <div className={styles.body}>
        <PeriodSection
          period={draft.period}
          onChange={(period) => {
            update({ period })
          }}
        />
        <Section title="Tipo">
          <SegmentedControl
            label="Tipo"
            options={TYPE_OPTIONS}
            value={draft.type ?? 'ALL'}
            onChange={(type) => {
              update({ type: type === 'ALL' ? null : type })
            }}
          />
        </Section>
        <TagsSection
          tagIds={draft.tagIds}
          onChange={(tagIds) => {
            update({ tagIds })
          }}
        />
        <Section title="Clase">
          {classFilter.field({
            value: draft.classSession,
            onChange: (classSession) => {
              update({ classSession })
            },
          })}
        </Section>
        <PendingSection
          pendingOnly={draft.pendingOnly}
          onChange={(pendingOnly) => {
            update({ pendingOnly })
          }}
        />
      </div>
    </Sheet>
  )
}

function sameFilters(a: EntryFilters, b: EntryFilters): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function useDraftCount(applied: EntryFilters, draft: EntryFilters) {
  const appliedCriteria = useEntryCriteria(applied)
  const draftCriteria = useEntryCriteria(draft)
  const appliedList = useEntryList(appliedCriteria)
  const appliedTotal = appliedList.isPlaceholderData
    ? undefined
    : appliedList.data?.pages[0]?.totalElements
  const known = sameFilters(applied, draft) ? appliedTotal : undefined
  return useEntryCount(draftCriteria, known)
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h3 id={titleId} className={styles.sectionTitle}>
        {title}
      </h3>
      {children}
    </section>
  )
}

function PeriodSection({
  period,
  onChange,
}: {
  period: PeriodFilter | null
  onChange: (period: PeriodFilter | null) => void
}) {
  const chosen = period?.preset ?? null
  const custom = period?.preset === 'custom' ? period : null

  return (
    <fieldset className={styles.section}>
      <legend className={styles.sectionTitle}>Periodo</legend>
      <div role="radiogroup" aria-label="Periodo" className={styles.periods}>
        {PERIOD_CHOICES.map((choice) => (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={chosen === choice}
            className={styles.period}
            onClick={() => {
              onChange(chosen === choice ? null : periodFor(choice))
            }}
          >
            {PERIOD_CHOICE_LABELS[choice]}
          </button>
        ))}
      </div>
      {custom && <CustomRange range={custom} onChange={onChange} />}
    </fieldset>
  )
}

function TagsSection({
  tagIds,
  onChange,
}: {
  tagIds: readonly string[]
  onChange: (tagIds: string[]) => void
}) {
  const { data: catalog = [] } = useTags()

  return (
    <Section title="Etiquetas">
      <div className={styles.tags}>
        {tagChoices(catalog).map((tag) => (
          <ChipToggle
            key={tag.id}
            variant="filter"
            label={tag.name}
            selected={tagIds.includes(tag.id)}
            onChange={(selected) => {
              onChange(selected ? [...tagIds, tag.id] : tagIds.filter((id) => id !== tag.id))
            }}
          />
        ))}
      </div>
      <p className={styles.help}>{TAGS_HELP}</p>
    </Section>
  )
}

function PendingSection({
  pendingOnly,
  onChange,
}: {
  pendingOnly: boolean
  onChange: (pendingOnly: boolean) => void
}) {
  const titleId = useId()
  const helpId = useId()

  return (
    <section className={styles.pending} aria-labelledby={titleId}>
      <div className={styles.pendingText}>
        <h3 id={titleId} className={styles.sectionTitle}>
          Pendientes
        </h3>
        <p id={helpId} className={styles.help}>
          Solo las que falta completar
        </p>
      </div>
      <Switch
        checked={pendingOnly}
        onChange={onChange}
        aria-labelledby={titleId}
        aria-describedby={helpId}
      />
    </section>
  )
}
