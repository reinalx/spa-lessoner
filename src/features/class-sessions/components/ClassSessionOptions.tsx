import { useEffect, useMemo, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { NEW_CLASS_SESSION } from '@/features/entries'
import { Button, cx, Icon, Skeleton } from '@/shared/ui'
import { useClassSessionList } from '../hooks/useClassSessionList'
import { classSlot, pickerGroups } from '../model/classPicker'
import { displayTitle } from '../model/classSession'
import { deviceTimeZone } from '../model/time'
import styles from './ClassSessionOptions.module.css'

interface ClassSessionOptionsProps {
  value: string | null | undefined
  onSelect: (classSessionId: string | null) => void
  label?: string
  allOption?: { selected: boolean; onSelect: () => void }
  newClassOption?: boolean
}

export function ClassSessionOptions({
  value,
  onSelect,
  label = '¿De qué clase es?',
  allOption,
  newClassOption = false,
}: ClassSessionOptionsProps) {
  const list = useClassSessionList()
  const listbox = useRef<HTMLDivElement>(null)
  const groups = useMemo(
    () => (list.data ? pickerGroups(list.data.pages, deviceTimeZone()) : []),
    [list.data],
  )

  useEffect(() => {
    const chosen = listbox.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    chosen?.focus()
  }, [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      listbox.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    )
    const current = options.indexOf(document.activeElement as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: Math.min(current + 1, options.length - 1),
      ArrowUp: Math.max(current - 1, 0),
      Home: 0,
      End: options.length - 1,
    }
    if (event.key in moves) {
      event.preventDefault()
      options[moves[event.key] ?? 0]?.focus()
    }
  }

  const noClasses = list.data?.pages[0]?.totalElements === 0

  return (
    <div className={styles.options}>
      <div
        ref={listbox}
        role="listbox"
        aria-label={label}
        className={styles.listbox}
        onKeyDown={handleKeyDown}
      >
        {newClassOption && (
          <Option
            className={styles.newClass}
            selected={value === NEW_CLASS_SESSION}
            onSelect={() => {
              onSelect(NEW_CLASS_SESSION)
            }}
          >
            <span className={styles.name}>
              <Icon name="add" size={20} strokeWidth={2.5} />
              Empezar una clase ahora
            </span>
          </Option>
        )}
        {allOption && (
          <Option selected={allOption.selected} onSelect={allOption.onSelect}>
            <span className={styles.name}>Todas las clases</span>
          </Option>
        )}
        <Option
          selected={value === null}
          onSelect={() => {
            onSelect(null)
          }}
        >
          <span className={styles.name}>Sin clase</span>
        </Option>
        {groups.map((group) => (
          <div key={group.month} role="group" aria-label={group.label} className={styles.group}>
            <div role="presentation" className={styles.month}>
              {group.label}
            </div>
            {group.sessions.map((session) => (
              <Option
                key={session.id}
                selected={value === session.id}
                onSelect={() => {
                  onSelect(session.id)
                }}
              >
                <span className={styles.name}>{displayTitle(session)}</span>
                <span className={styles.slot}>{classSlot(session)}</span>
              </Option>
            ))}
          </div>
        ))}
      </div>
      {list.isPending && <Loading />}
      {list.isError && !list.data && (
        <Failure
          message="No se han podido cargar las clases."
          onRetry={() => {
            void list.refetch()
          }}
        />
      )}
      {noClasses && <p className={styles.empty}>Aún no tienes clases anteriores.</p>}
      {list.hasNextPage && (
        <Button
          variant="ghost"
          className={styles.more}
          loading={list.isFetchingNextPage}
          onClick={() => {
            void list.fetchNextPage()
          }}
        >
          {list.isFetchNextPageError ? 'Reintentar' : 'Ver clases anteriores'}
        </Button>
      )}
    </div>
  )
}

interface OptionProps {
  selected: boolean
  onSelect: () => void
  children: ReactNode
  className?: string
}

function Option({ selected, onSelect, children, className }: OptionProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      className={cx(styles.option, selected && styles.selected, className)}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      <span className={styles.text}>{children}</span>
      <span className={styles.mark} aria-hidden="true">
        {selected && <Icon name="check" size={14} strokeWidth={3} />}
      </span>
    </div>
  )
}

function Loading() {
  return (
    <div aria-busy="true" className={styles.loading}>
      <span className="visually-hidden" role="status">
        Cargando las clases…
      </span>
      {[0, 1, 2].map((row) => (
        <Skeleton key={row} width="100%" height="48px" radius="var(--radius-md)" />
      ))}
    </div>
  )
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className={styles.failure}>
      <p role="alert" className={styles.failureText}>
        {message}
      </p>
      <Button variant="secondary" onClick={onRetry}>
        Reintentar
      </Button>
    </div>
  )
}
