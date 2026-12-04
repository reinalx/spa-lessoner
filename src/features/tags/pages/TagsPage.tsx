import { useState } from 'react'
import {
  Button,
  DESKTOP_QUERY,
  EmptyState,
  Icon,
  LoadFailure,
  useMediaQuery,
  useToast,
} from '@/shared/ui'
import { DeleteTagConfirm } from '../components/DeleteTagConfirm'
import { TagSheet } from '../components/TagSheet'
import { TagsList, TagsListSkeleton } from '../components/TagsList'
import { useDeleteTag } from '../hooks/useDeleteTag'
import { useNewTagSheet } from '../hooks/useNewTagSheet'
import { useTags } from '../hooks/useTags'
import type { TagOverview } from '../model/tag'
import styles from './TagsPage.module.css'

const NOTICE_KEY = 'tag-deletion'

interface Selection {
  tag: TagOverview
  view: 'edit' | 'delete' | 'closed'
  session: number
}

export function TagsPage() {
  const tags = useTags()
  const toast = useToast()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const newTag = useNewTagSheet()
  const { mutateAsync, isPending: deleting } = useDeleteTag()
  const [selection, setSelection] = useState<Selection | null>(null)
  const [newSession, setNewSession] = useState(0)
  const [wasCreating, setWasCreating] = useState(newTag.open)

  // Every opening starts from a blank form, while the one leaving keeps what it showed.
  if (newTag.open !== wasCreating) {
    setWasCreating(newTag.open)
    if (newTag.open) setNewSession(newSession + 1)
  }

  const open = (tag: TagOverview) => {
    setSelection({ tag, view: 'edit', session: (selection?.session ?? 0) + 1 })
  }

  const show = (view: Selection['view']) => {
    setSelection((current) => current && { ...current, view })
  }

  const remove = async (tag: TagOverview) => {
    try {
      await mutateAsync(tag.id)
      toast.show({ key: NOTICE_KEY, message: `Etiqueta «${tag.name}» eliminada` })
    } catch {
      toast.show({
        key: NOTICE_KEY,
        tone: 'error',
        message: 'No se ha podido eliminar. La etiqueta sigue ahí.',
        action: { label: 'Reintentar', onClick: () => void remove(tag) },
      })
    }
    // A retry from the notice can land while another tag is open: that one stays.
    setSelection((current) =>
      current?.tag.id === tag.id ? { ...current, view: 'closed' } : current,
    )
  }

  return (
    <div className={styles.page}>
      {tags.data ? (
        tags.data.length === 0 ? (
          <EmptyState
            icon="tag"
            title="Aún no tienes etiquetas"
            description="Crea una para clasificar tus entradas. También puedes crearlas al añadir una entrada."
            action={
              <Button onClick={newTag.show}>
                <Icon name="add" size={18} strokeWidth={2.5} />
                Nueva etiqueta
              </Button>
            }
          />
        ) : (
          <>
            <p className={styles.summary}>{summary(tags.data.length, desktop)}</p>
            <TagsList tags={tags.data} onOpen={open} />
          </>
        )
      ) : tags.isError ? (
        <LoadFailure
          variant="block"
          message="No se han podido cargar tus etiquetas."
          onRetry={() => void tags.refetch()}
        />
      ) : (
        <TagsListSkeleton />
      )}

      <TagSheet
        key={`new-${String(newSession)}`}
        open={newTag.open}
        onClose={newTag.hide}
        onDelete={newTag.hide}
      />
      {selection && (
        <>
          <TagSheet
            key={`edit-${String(selection.session)}`}
            open={selection.view === 'edit'}
            tag={selection.tag}
            onClose={() => {
              show('closed')
            }}
            onDelete={() => {
              show('delete')
            }}
          />
          <DeleteTagConfirm
            key={`delete-${String(selection.session)}`}
            open={selection.view === 'delete'}
            tag={selection.tag}
            deleting={deleting}
            onConfirm={() => void remove(selection.tag)}
            onCancel={() => {
              show('edit')
            }}
          />
        </>
      )}
    </div>
  )
}

function summary(count: number, desktop: boolean): string {
  const total = count === 1 ? '1 etiqueta' : `${String(count)} etiquetas`
  return desktop ? `${total} · las más usadas primero` : total
}
