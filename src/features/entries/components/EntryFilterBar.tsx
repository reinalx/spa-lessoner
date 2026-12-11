import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTags } from '@/features/tags'
import { Icon, Popover, cx } from '@/shared/ui'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import {
  ENTRY_TYPE_LABELS,
  FILTER_NAMES,
  PERIOD_CHOICE_LABELS,
  TAGS_HELP,
  desktopTagsLabel,
  tagChoices,
  entryCountStatus,
} from '../model/entryFilterLabels'
import {
  PERIOD_CHOICES,
  activeFilters,
  periodFor,
  type EntryFilterKey,
  type EntryFilters,
} from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { CustomRange } from './CustomRange'
import { EntrySearchField } from './EntrySearchField'
import { FilterValue } from './FilterValue'
import styles from './EntryFilterBar.module.css'

interface EntryFilterBarProps {
  classFilter: ClassFilterSlot
  count: number | undefined
  filtering: boolean
  refresh?: ReactNode
}

type MenuKey = Exclude<EntryFilterKey, 'pending'>

export function EntryFilterBar({ classFilter, count, filtering, refresh }: EntryFilterBarProps) {
  const { filters, apply, clear } = useEntryFilters()
  const active = activeFilters(filters)
  const update = (changes: Partial<EntryFilters>) => {
    apply({ ...filters, ...changes })
  }

  return (
    <div role="group" aria-label="Filtros" className={styles.bar}>
      <EntrySearchField />
      {(['period', 'type', 'tags', 'classSession'] as const).map((key) => (
        <MenuChip
          key={key}
          filterKey={key}
          active={active.includes(key)}
          value={<ChipValue filterKey={key} filters={filters} classFilter={classFilter} />}
        >
          {(close) => (
            <FilterMenu
              filterKey={key}
              filters={filters}
              update={update}
              close={close}
              classFilter={classFilter}
            />
          )}
        </MenuChip>
      ))}
      <button
        type="button"
        aria-pressed={filters.pendingOnly}
        className={cx(styles.chip, filters.pendingOnly && styles.active)}
        onClick={() => {
          update({ pendingOnly: !filters.pendingOnly })
        }}
      >
        {FILTER_NAMES.pending}
      </button>
      <div className={styles.summary}>
        {active.length > 0 && (
          <>
            <span role="status" className={styles.count}>
              {entryCountStatus(count, filtering)}
            </span>
            <button type="button" className={styles.clear} onClick={clear}>
              Quitar filtros
            </button>
          </>
        )}
      </div>
      {refresh}
    </div>
  )
}

interface MenuChipProps {
  filterKey: MenuKey
  active: boolean
  value: ReactNode
  children: (close: () => void) => ReactNode
}

function MenuChip({ filterKey, active, value, children }: MenuChipProps) {
  const [open, setOpen] = useState(false)
  const chip = useRef<HTMLButtonElement>(null)
  const chipId = useId()
  const name = FILTER_NAMES[filterKey]
  const close = () => {
    setOpen(false)
  }
  const closeAndFocus = () => {
    close()
    document.getElementById(chipId)?.focus()
  }

  return (
    <Popover
      open={open}
      onClose={close}
      returnFocusTo={chip}
      role="dialog"
      aria-label={name}
      className={cx(styles.menu, filterKey === 'tags' && styles.multiMenu)}
      onKeyDown={tabWithin}
      anchor={
        <button
          ref={chip}
          id={chipId}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          className={cx(styles.chip, styles.menuChip, active && styles.active)}
          onClick={() => {
            setOpen((current) => !current)
          }}
        >
          {name}
          {active && (
            <>
              {' '}
              <span className={styles.value}>· {value}</span>
            </>
          )}
          <span className={styles.chevron} aria-hidden="true">
            <Icon name="chevron" size={16} />
          </span>
        </button>
      }
    >
      {children(closeAndFocus)}
    </Popover>
  )
}

interface FilterMenuProps {
  filterKey: MenuKey
  filters: EntryFilters
  update: (changes: Partial<EntryFilters>) => void
  close: () => void
  classFilter: ClassFilterSlot
}

function FilterMenu({ filterKey, filters, update, close, classFilter }: FilterMenuProps) {
  const { data: catalog = [] } = useTags()

  switch (filterKey) {
    case 'period': {
      const chosen = filters.period?.preset ?? null
      return (
        <>
          <SingleChoiceMenu
            choices={PERIOD_CHOICES.map((choice) => ({
              value: choice,
              label: PERIOD_CHOICE_LABELS[choice],
            }))}
            chosen={chosen}
            onChoose={(choice) => {
              update({ period: chosen === choice ? null : periodFor(choice) })
              if (choice !== 'custom') close()
            }}
          />
          {filters.period?.preset === 'custom' && (
            <CustomRange
              variant="menu"
              range={filters.period}
              onChange={(period) => {
                update({ period })
              }}
            />
          )}
        </>
      )
    }
    case 'type':
      return (
        <SingleChoiceMenu
          choices={([null, 'ERROR', 'IMPROVEMENT'] as const).map((type) => ({
            value: type,
            label: type ? ENTRY_TYPE_LABELS[type] : 'Todos',
          }))}
          chosen={filters.type}
          onChoose={(type) => {
            update({ type })
            close()
          }}
        />
      )
    case 'tags':
      return (
        <MultiChoiceMenu
          choices={tagChoices(catalog).map((tag) => ({ value: tag.id, label: tag.name }))}
          chosen={filters.tagIds}
          onChange={(tagIds) => {
            update({ tagIds })
          }}
        />
      )
    case 'classSession':
      return classFilter.menu({
        value: filters.classSession,
        onChange: (classSession) => {
          update({ classSession })
          close()
        },
      })
  }
}

interface Choice<T> {
  value: T
  label: string
}

interface SingleChoiceMenuProps<T> {
  choices: readonly Choice<T>[]
  chosen: T | null
  onChoose: (value: T) => void
}

function SingleChoiceMenu<T>({ choices, chosen, onChoose }: SingleChoiceMenuProps<T>) {
  return (
    <div role="group" className={styles.options}>
      {choices.map(({ value, label }) => (
        <button
          key={label}
          type="button"
          role="menuitemradio"
          aria-checked={chosen === value}
          className={styles.option}
          onClick={() => {
            onChoose(value)
          }}
        >
          <span className={styles.optionText}>{label}</span>
          {chosen === value && <Icon name="check" size={14} strokeWidth={2.5} />}
        </button>
      ))}
    </div>
  )
}

interface MultiChoiceMenuProps {
  choices: readonly Choice<string>[]
  chosen: readonly string[]
  onChange: (chosen: string[]) => void
}

function MultiChoiceMenu({ choices, chosen, onChange }: MultiChoiceMenuProps) {
  return (
    <>
      <div className={styles.checks}>
        {choices.map(({ value, label }) => {
          const checked = chosen.includes(value)
          return (
            <label key={value} className={cx(styles.option, checked && styles.checked)}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={checked}
                onChange={() => {
                  onChange(checked ? chosen.filter((id) => id !== value) : [...chosen, value])
                }}
              />
              <span className={styles.optionText}>{label}</span>
            </label>
          )
        })}
      </div>
      <div className={styles.footer}>
        <span>{TAGS_HELP}</span>
        <button
          type="button"
          className={styles.clear}
          onClick={() => {
            onChange([])
          }}
        >
          Limpiar
        </button>
      </div>
    </>
  )
}

function ChipValue({ filterKey, filters, classFilter }: Omit<FilterMenuProps, 'update' | 'close'>) {
  const { data: catalog = [] } = useTags()
  if (filterKey === 'tags') return desktopTagsLabel(filters.tagIds, catalog)
  return <FilterValue filterKey={filterKey} filters={filters} classFilter={classFilter} />
}

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled)'

// The popover closes on any Tab; moving between its own controls must keep it open.
function tabWithin(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'Tab') return
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE))
  const current = controls.indexOf(document.activeElement as HTMLElement)
  const next = current === -1 ? undefined : controls[current + (event.shiftKey ? -1 : 1)]
  if (!next) return
  event.preventDefault()
  next.focus()
}
