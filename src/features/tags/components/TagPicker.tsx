import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Button, ChipToggle, Icon, Skeleton } from '@/shared/ui'
import { useTags } from '../hooks/useTags'
import type { Tag, TagOverview } from '../model/tag'
import { visibleTags } from '../model/visibleTags'
import { NewTagField } from './NewTagField'
import styles from './TagPicker.module.css'

const SKELETON_CHIPS = 4

export interface TagPickerHandle {
  focusFirst: () => void
  collapse: () => void
}

interface TagPickerProps {
  ref?: Ref<TagPickerHandle>
  selectedIds: readonly string[]
  onChange: (selectedIds: string[]) => void
  entryTags?: readonly Tag[]
  error?: string
}

const NO_TAGS: readonly Tag[] = []

export function TagPicker({
  ref,
  selectedIds,
  onChange,
  entryTags = NO_TAGS,
  error,
}: TagPickerProps) {
  const labelId = useId()
  const tags = useTags()
  const [expanded, setExpanded] = useState(false)
  const group = useRef<HTMLDivElement>(null)
  const firstRevealed = useRef<number | null>(null)
  const focusWhenLoaded = useRef(false)

  const focusFirst = () => {
    const first = group.current?.querySelector('button')
    focusWhenLoaded.current = !first
    first?.focus()
  }

  useEffect(() => {
    if (tags.data && focusWhenLoaded.current) focusFirst()
  }, [tags.data])

  useEffect(() => {
    if (!expanded || firstRevealed.current === null) return
    group.current?.querySelectorAll('button')[firstRevealed.current]?.focus()
    firstRevealed.current = null
  }, [expanded])

  useImperativeHandle(ref, () => ({
    focusFirst,
    collapse: () => {
      setExpanded(false)
    },
  }))

  const toggle = (id: string, selected: boolean) => {
    const others = selectedIds.filter((current) => current !== id)
    onChange(selected ? [...others, id] : others)
  }

  const showAll = (firstHidden: number) => {
    firstRevealed.current = firstHidden
    setExpanded(true)
  }

  return (
    <div className={styles.picker}>
      <span id={labelId} className={styles.label}>
        Etiquetas
      </span>
      {tags.data ? (
        <Catalog
          tags={tags.data}
          entryTags={entryTags}
          selectedIds={selectedIds}
          expanded={expanded}
          groupRef={group}
          labelId={labelId}
          onToggle={toggle}
          onShowAll={showAll}
        />
      ) : tags.isError ? (
        <div className={styles.message}>
          <p>No se han podido cargar las etiquetas.</p>
          <Button
            variant="ghost"
            className={styles.action}
            onClick={() => {
              void tags.refetch()
            }}
          >
            Reintentar
          </Button>
        </div>
      ) : (
        <Loading />
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}

interface CatalogProps {
  tags: readonly TagOverview[]
  entryTags: readonly Tag[]
  selectedIds: readonly string[]
  expanded: boolean
  groupRef: Ref<HTMLDivElement>
  labelId: string
  onToggle: (id: string, selected: boolean) => void
  onShowAll: (firstHidden: number) => void
}

function Catalog({
  tags,
  entryTags,
  selectedIds,
  expanded,
  groupRef,
  labelId,
  onToggle,
  onShowAll,
}: CatalogProps) {
  const [creating, setCreating] = useState(false)
  const newTagChip = useRef<HTMLButtonElement>(null)
  const wasCreating = useRef(false)

  useEffect(() => {
    if (!creating && wasCreating.current) newTagChip.current?.focus()
    wasCreating.current = creating
  }, [creating])

  const shown = visibleTags(tags, selectedIds, expanded)
  const deleted = entryTags.filter((tag) => !tags.some(({ id }) => id === tag.id))

  return (
    <>
      <div ref={groupRef} className={styles.chips}>
        <div role="group" aria-labelledby={labelId} className={styles.group}>
          {[...shown, ...deleted].map((tag) => (
            <ChipToggle
              key={tag.id}
              label={tag.name}
              selected={selectedIds.includes(tag.id)}
              onChange={(selected) => {
                onToggle(tag.id, selected)
              }}
            />
          ))}
        </div>
        {!creating && (
          <button
            ref={newTagChip}
            type="button"
            className={styles.newTag}
            onClick={() => {
              setCreating(true)
            }}
          >
            <Icon name="add" size={16} strokeWidth={2.5} />
            Nueva etiqueta
          </button>
        )}
      </div>
      {creating && (
        <NewTagField
          tags={tags}
          selectedIds={selectedIds}
          onToggle={onToggle}
          onClose={() => {
            setCreating(false)
          }}
        />
      )}
      {shown.length < tags.length && (
        <Button
          variant="ghost"
          className={styles.action}
          aria-expanded={false}
          onClick={() => {
            onShowAll(tags.findIndex((tag) => !shown.includes(tag)))
          }}
        >
          Más etiquetas
        </Button>
      )}
    </>
  )
}

function Loading() {
  return (
    <div className={styles.chips}>
      {Array.from({ length: SKELETON_CHIPS }, (_, index) => (
        <Skeleton key={index} width="96px" height="var(--touch-target)" radius="999px" />
      ))}
    </div>
  )
}
