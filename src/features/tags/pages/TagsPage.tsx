import { useState, type ReactNode } from 'react'
import { Button, DESKTOP_QUERY, Icon, useMediaQuery, useToast } from '@/shared/ui'
import { DeleteTagConfirm } from '../components/DeleteTagConfirm'
import { NoTags } from '../components/NoTags'
import { TagsLoadFailure } from '../components/TagsLoadFailure'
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

interface TagsPageProps {
  back?: ReactNode
}

export function TagsPage({ back }: TagsPageProps) {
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

  const total = tags.data?.length ?? 0

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {back && <div className={styles.back}>{back}</div>}
        <div className={styles.heading}>
          <h1 className={styles.title}>Etiquetas</h1>
          {total > 0 && <p className={styles.total}>{countLabel(total)}</p>}
        </div>
        {total > 0 && (
          <Button className={styles.newTag} onClick={newTag.show}>
            <Icon name="add" size={18} strokeWidth={2.5} />
            {desktop ? 'Nueva etiqueta' : 'Nueva'}
          </Button>
        )}
      </header>

      {tags.data ? (
        tags.data.length === 0 ? (
          <NoTags onCreate={newTag.show} />
        ) : (
          <>
            <TagsList tags={tags.data} onOpen={open} />
            <p className={styles.note}>
              El número es cuántas entradas tiene cada etiqueta. {desktop ? 'Pulsa' : 'Toca'} una
              para renombrarla o eliminarla.
            </p>
          </>
        )
      ) : tags.isError ? (
        <TagsLoadFailure onRetry={() => void tags.refetch()} />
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

function countLabel(count: number): string {
  return count === 1 ? '1 etiqueta' : `${String(count)} etiquetas`
}
