import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import { Button, DESKTOP_QUERY, Icon, Sheet, TextField, useMediaQuery, useToast } from '@/shared/ui'
import { isTagNotFound, nameConflict } from '../api/tagsApi'
import { useCreateTag } from '../hooks/useCreateTag'
import { useDeletedTags } from '../hooks/useDeletedTags'
import { useRenameTag } from '../hooks/useRenameTag'
import { useTags } from '../hooks/useTags'
import { formatEntryCount } from '../model/formatEntryCount'
import type { TagOverview } from '../model/tag'
import { normalizeTagName, sameTagName, TAG_NAME_MAX_LENGTH } from '../model/tagName'
import styles from './TagSheet.module.css'

interface TagSheetProps {
  open: boolean
  /** Without a tag, the sheet creates one. */
  tag?: TagOverview
  onClose: () => void
  onDelete: () => void
}

const inUseMessage = (name: string) => `Ya tienes una etiqueta «${name}».`
const deletedMessage = (name: string) =>
  `Ya tuviste una etiqueta «${name}». Créala de nuevo para recuperarla.`

export function TagSheet({ open, tag, onClose, onDelete }: TagSheetProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const toast = useToast()
  const formId = useId()
  const input = useRef<HTMLInputElement>(null)
  const tags = useTags()
  const deletedTags = useDeletedTags(open)
  const create = useCreateTag('screen')
  const rename = useRenameTag()
  const [text, setText] = useState(tag?.name ?? '')

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  const mutation = tag ? rename : create
  const saving = mutation.isPending
  const name = normalizeTagName(text)
  // Once saved, the refreshed list holds this very name while the sheet is still leaving.
  const live = !mutation.isSuccess
  const inUse = live
    ? tags.data?.find((other) => other.id !== tag?.id && sameTagName(other.name, name))
    : undefined
  const deleted =
    live && !inUse
      ? deletedTags.data?.find((other) => other.id !== tag?.id && sameTagName(other.name, name))
      : undefined
  const recovering = tag ? undefined : deleted
  const liveError = inUse
    ? inUseMessage(inUse.name)
    : tag && deleted
      ? deletedMessage(deleted.name)
      : undefined
  const error = liveError ?? serverMessage(mutation.error)

  const close = () => {
    if (!saving) onClose()
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving || !name || liveError) return
    if (!tag) {
      create.mutate(name, { onSuccess: onClose })
      return
    }
    if (name === tag.name) {
      onClose()
      return
    }
    rename.mutate(
      { id: tag.id, name },
      {
        onSuccess: onClose,
        onError: (failure) => {
          if (!isTagNotFound(failure)) return
          onClose()
          toast.show({ message: 'Esta etiqueta ya no existe.' })
        },
      },
    )
  }

  const submitLabel = recovering ? 'Recuperar' : tag ? 'Guardar' : 'Crear'
  const deleteButton = tag && (
    <button type="button" className={styles.delete} disabled={saving} onClick={onDelete}>
      <Icon name="trash" size={20} />
      Eliminar etiqueta
    </button>
  )

  return (
    <Sheet
      open={open}
      onClose={close}
      title={tag ? 'Etiqueta' : 'Nueva etiqueta'}
      {...(desktop && {
        closeTitle: 'Cerrar (Esc)',
        footer: (
          <div className={styles.footer}>
            {deleteButton}
            <span className={styles.spacer} />
            <Button variant="secondary" onClick={close}>
              Cancelar
            </Button>
            <Button type="submit" form={formId} loading={saving}>
              {submitLabel}
            </Button>
          </div>
        ),
      })}
    >
      <form id={formId} className={styles.form} onSubmit={submit} noValidate>
        <TextField
          ref={input}
          label="Nombre"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={TAG_NAME_MAX_LENGTH}
          value={text}
          error={error}
          hint={hint(tag, recovering)}
          onChange={(event) => {
            setText(event.target.value)
            mutation.reset()
          }}
        />
        {!desktop && (
          <>
            <Button type="submit" size="large" loading={saving}>
              {submitLabel}
            </Button>
            {deleteButton}
          </>
        )}
      </form>
    </Sheet>
  )
}

function hint(tag: TagOverview | undefined, recovering: TagOverview | undefined): string {
  if (tag) {
    const entries = formatEntryCount(tag.entryCount)
    return tag.entryCount === 0
      ? 'No está en ninguna entrada.'
      : `Está en ${entries}. El nuevo nombre se verá en todas.`
  }
  if (!recovering) return `Máximo ${String(TAG_NAME_MAX_LENGTH)} caracteres.`
  const entries =
    recovering.entryCount === 0
      ? 'sin entradas'
      : recovering.entryCount === 1
        ? 'con su entrada'
        : `con sus ${formatEntryCount(recovering.entryCount)}`
  return `Recuperarás «${recovering.name}» ${entries}.`
}

function serverMessage(error: Error | null): string | undefined {
  if (!error || isTagNotFound(error)) return undefined
  const conflict = nameConflict(error)
  if (!conflict) return 'No se ha podido guardar la etiqueta.'
  return conflict.deleted ? deletedMessage(conflict.name) : inUseMessage(conflict.name)
}
