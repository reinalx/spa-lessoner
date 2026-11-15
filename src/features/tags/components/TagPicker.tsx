import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Button, ChipToggle, Skeleton } from '@/shared/ui'
import { useTags } from '../hooks/useTags'
import type { Tag } from '../model/tag'
import { tagColor } from '../model/tagColor'
import { visibleTags } from '../model/visibleTags'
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
  error?: string
}

export function TagPicker({ ref, selectedIds, onChange, error }: TagPickerProps) {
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
    onChange(selected ? [...selectedIds, id] : selectedIds.filter((current) => current !== id))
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
  tags: readonly Tag[]
  selectedIds: readonly string[]
  expanded: boolean
  groupRef: Ref<HTMLDivElement>
  labelId: string
  onToggle: (id: string, selected: boolean) => void
  onShowAll: (firstHidden: number) => void
}

function Catalog({
  tags,
  selectedIds,
  expanded,
  groupRef,
  labelId,
  onToggle,
  onShowAll,
}: CatalogProps) {
  if (tags.length === 0) return <p className={styles.message}>Aún no tienes etiquetas.</p>

  const shown = visibleTags(tags, selectedIds, expanded)

  return (
    <>
      <div ref={groupRef} role="group" aria-labelledby={labelId} className={styles.chips}>
        {shown.map((tag) => (
          <ChipToggle
            key={tag.id}
            label={tag.name}
            tagColor={tagColor(tag.color)}
            selected={selectedIds.includes(tag.id)}
            onChange={(selected) => {
              onToggle(tag.id, selected)
            }}
          />
        ))}
      </div>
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
