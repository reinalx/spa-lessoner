import { useId, useRef, useState, type ReactNode } from 'react'
import { useTags } from '@/features/tags'
import { Icon, Popover, cx } from '@/shared/ui'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import {
  ENTRY_TYPE_LABELS,
  FILTER_NAMES,
  PERIOD_CHOICE_LABELS,
  TAGS_HELP,
  entryCountLabel,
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
import { FilterValue } from './FilterValue'
import styles from './EntryFilterBar.module.css'

interface EntryFilterBarProps {
  classFilter: ClassFilterSlot
  count: number | undefined
}

type MenuKey = Exclude<EntryFilterKey, 'pending'>

export function EntryFilterBar({ classFilter, count }: EntryFilterBarProps) {
  const { filters, apply, clear } = useEntryFilters()
  const active = activeFilters(filters)
  const update = (changes: Partial<EntryFilters>) => {
    apply({ ...filters, ...changes })
  }

  return (
    <div role="group" aria-label="Filtros" className={styles.bar}>
      {(['period', 'type', 'tags', 'classSession'] as const).map((key) => (
        <MenuChip
          key={key}
          filterKey={key}
          active={active.includes(key)}
          value={<FilterValue filterKey={key} filters={filters} classFilter={classFilter} />}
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
      {active.length > 0 && (
        <>
          <span role="status" className={styles.count}>
            {count !== undefined && entryCountLabel(count)}
          </span>
          <button type="button" className={styles.clear} onClick={clear}>
            Quitar filtros
          </button>
        </>
      )}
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
      className={styles.menu}
      anchor={
        <button
          ref={chip}
          id={chipId}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-labelledby={active ? `${chipId}-name ${chipId}-value` : undefined}
          className={cx(styles.chip, active && styles.active)}
          onClick={() => {
            setOpen((current) => !current)
          }}
        >
          {active ? (
            <>
              <span id={`${chipId}-name`} hidden>
                {name}:
              </span>
              <span id={`${chipId}-value`}>{value}</span>
            </>
          ) : (
            name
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
          {PERIOD_CHOICES.map((choice) => (
            <MenuOption
              key={choice}
              selected={chosen === choice}
              onPress={() => {
                update({ period: chosen === choice ? null : periodFor(choice) })
                if (choice !== 'custom') close()
              }}
            >
              {PERIOD_CHOICE_LABELS[choice]}
            </MenuOption>
          ))}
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
        <>
          {([null, 'ERROR', 'IMPROVEMENT'] as const).map((type) => (
            <MenuOption
              key={type ?? 'ALL'}
              selected={filters.type === type}
              onPress={() => {
                update({ type })
                close()
              }}
            >
              {type ? ENTRY_TYPE_LABELS[type] : 'Todos'}
            </MenuOption>
          ))}
        </>
      )
    case 'tags':
      return (
        <>
          <p className={styles.help}>{TAGS_HELP}</p>
          {catalog.map((tag) => {
            const selected = filters.tagIds.includes(tag.id)
            return (
              <MenuOption
                key={tag.id}
                selected={selected}
                onPress={() => {
                  update({
                    tagIds: selected
                      ? filters.tagIds.filter((id) => id !== tag.id)
                      : [...filters.tagIds, tag.id],
                  })
                }}
              >
                {tag.name}
              </MenuOption>
            )
          })}
        </>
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

interface MenuOptionProps {
  selected: boolean
  onPress: () => void
  children: ReactNode
}

function MenuOption({ selected, onPress, children }: MenuOptionProps) {
  return (
    <button type="button" aria-pressed={selected} className={styles.option} onClick={onPress}>
      <span className={styles.optionText}>{children}</span>
      {selected && <Icon name="check" size={14} strokeWidth={2.5} />}
    </button>
  )
}
