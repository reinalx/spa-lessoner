import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Icon } from '@/shared/ui'
import { nameConflict } from '../api/tagsApi'
import { appendTag } from '../hooks/tagsCache'
import { useCreateTag } from '../hooks/useCreateTag'
import type { TagOverview } from '../model/tag'
import {
  matchesTagSearch,
  normalizeTagName,
  sameTagName,
  TAG_NAME_MAX_LENGTH,
} from '../model/tagName'
import styles from './NewTagField.module.css'

const MAX_MATCHES = 4

interface NewTagFieldProps {
  tags: readonly TagOverview[]
  selectedIds: readonly string[]
  onToggle: (id: string, selected: boolean) => void
  onClose: () => void
}

export function NewTagField({ tags, selectedIds, onToggle, onClose }: NewTagFieldProps) {
  const queryClient = useQueryClient()
  const create = useCreateTag('picker')
  const [text, setText] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  const errorId = useId()
  // The chips stay usable while the tag is being created: the answer must add to the latest choice.
  const latestToggle = useRef(onToggle)

  useEffect(() => {
    latestToggle.current = onToggle
  })

  useEffect(() => {
    input.current?.focus()
  }, [])

  const name = normalizeTagName(text)
  const matches = name
    ? tags.filter((tag) => matchesTagSearch(tag.name, name)).slice(0, MAX_MATCHES)
    : []
  const exact = tags.find((tag) => sameTagName(tag.name, name))
  const failed = create.isError && !nameConflict(create.error)

  const choose = (id: string) => {
    latestToggle.current(id, true)
    onClose()
  }

  const submit = () => {
    if (!name || create.isPending) return
    if (exact) {
      choose(exact.id)
      return
    }
    create.mutate(name, {
      onSuccess: ({ tag }) => {
        choose(tag.id)
      },
      onError: (error) => {
        const taken = nameConflict(error)
        if (!taken) return
        appendTag(queryClient, {
          id: taken.tagId,
          name: taken.name,
          color: 'SLATE',
          entryCount: 0,
        })
        choose(taken.tagId)
      },
    })
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return
    // Neither the entry form nor the sheet around it must react to these keys.
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Enter') submit()
    else onClose()
  }

  return (
    <div className={styles.newTag}>
      <div className={styles.field}>
        <input
          ref={input}
          role="combobox"
          aria-label="Nombre de la etiqueta"
          aria-expanded="true"
          aria-controls={listId}
          aria-describedby={failed ? errorId : undefined}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={TAG_NAME_MAX_LENGTH}
          placeholder="Busca o crea una etiqueta"
          className={styles.input}
          disabled={create.isPending}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            create.reset()
          }}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          className={styles.cancel}
          aria-label="Cancelar nueva etiqueta"
          onClick={onClose}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      {failed && (
        <p id={errorId} role="alert" className={styles.error}>
          No se ha podido crear la etiqueta.
        </p>
      )}
      <div id={listId} role="listbox" aria-label="Etiquetas" className={styles.list}>
        {matches.map((tag) => {
          const selected = selectedIds.includes(tag.id)
          return (
            <button
              key={tag.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={styles.option}
              disabled={create.isPending}
              onClick={() => {
                onToggle(tag.id, !selected)
                onClose()
              }}
            >
              {tag.name}
              {selected && <Icon name="check" size={18} strokeWidth={2.5} />}
            </button>
          )
        })}
        {name && !exact && (
          <button
            type="button"
            role="option"
            aria-selected={false}
            className={styles.create}
            disabled={create.isPending}
            onClick={submit}
          >
            <Icon name="add" size={18} strokeWidth={2.5} />
            <span>
              Crear «<strong>{name}</strong>»
            </span>
          </button>
        )}
        {!name && <p className={styles.hint}>Escribe el nombre de la etiqueta.</p>}
      </div>
    </div>
  )
}
