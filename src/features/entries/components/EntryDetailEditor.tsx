import { useEffect, useRef, type ReactNode } from 'react'
import { Button, cx } from '@/shared/ui'
import { TagPicker, type TagPickerHandle } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { useEntryDetailKeys } from '../hooks/useEntryDetailKeys'
import { useEntryEditor } from '../hooks/useEntryEditor'
import { sameContent } from '../model/entryDraft'
import { draftFromEntry } from '../model/entryEdit'
import { HeaderButton } from './EntryDetailHeader'
import { EntryTypeSelector } from './EntryTypeSelector'
import { EntryPhraseFields, type EntryPhraseFieldsHandle } from './EntryPhraseFields'
import styles from './EntryDetail.module.css'

const MESSAGES = {
  originalText: 'Escribe lo que dijiste',
  correctedText: 'Escribe la forma correcta',
}

export type EditFocus = 'explanation' | 'tags'

interface EntryDetailEditorProps {
  entry: Entry
  focus?: EditFocus
  desktop: boolean
  paused: boolean
  onCancel: () => void
  onSaved: (saved: Entry) => void
  onGone: () => void
  onUnchanged: () => void
  onDirtyChange: (dirty: boolean) => void
}

export function EntryDetailEditor({
  entry,
  focus = 'explanation',
  desktop,
  paused,
  onCancel,
  onSaved,
  onGone,
  onUnchanged,
  onDirtyChange,
}: EntryDetailEditorProps) {
  const phrases = useRef<EntryPhraseFieldsHandle>(null)
  const tagPicker = useRef<TagPickerHandle>(null)
  const editor = useEntryEditor(entry, {
    onSaved: (saved) => {
      onSaved(saved)
    },
    onGone,
    onUnchanged,
    onInvalid: (field) => phrases.current?.focusInvalid(field),
  })
  const dirty = !sameContent(draftFromEntry(entry), editor.draft)
  const failed = editor.notice === 'offline' || editor.notice === 'unexpected'

  useEffect(() => {
    onDirtyChange(dirty)
  }, [dirty, onDirtyChange])

  useEffect(() => {
    if (focus === 'tags') tagPicker.current?.focusFirst()
    else phrases.current?.focusField('explanation')
    return () => {
      onDirtyChange(false)
    }
  }, [focus, onDirtyChange])

  useEntryDetailKeys({
    enabled: !paused,
    desktop,
    onEscape: onCancel,
    onSave: () => void editor.submit(),
  })

  const save = () => void editor.submit()

  return (
    <>
      <header className={styles.header} data-swipe-area="">
        <h2 className={styles.heading}>Editar entrada</h2>
        <HeaderButton
          icon="close"
          label="Cancelar la edición"
          shortcut={desktop ? 'Esc' : undefined}
          title={desktop ? 'Cancelar (Esc)' : undefined}
          onClick={onCancel}
        />
      </header>
      <div className={cx(styles.body, styles.editBody)}>
        <EntryTypeSelector
          value={editor.draft.type}
          onChange={editor.changeType}
          size={desktop ? 'compact' : 'large'}
          disabled={editor.saving}
        />
        <EntryPhraseFields
          ref={phrases}
          draft={editor.draft}
          errors={editor.errors}
          onChange={editor.change}
          explanationOpen
          correctedLabel={
            editor.draft.type === 'ERROR' ? 'Cómo se dice' : 'Cómo sonaría más natural'
          }
          submitOnEnter={false}
          messages={MESSAGES}
          tags={
            <TagPicker
              ref={tagPicker}
              entryTags={entry.tags}
              selectedIds={editor.draft.tagIds}
              onChange={editor.changeTags}
              error={editor.tagsNotice ?? undefined}
            />
          }
        />
      </div>
      {failed && <SaveFailure onRetry={save} />}
      <footer className={styles.editFooter}>
        <Button
          variant="secondary"
          className={styles.secondary}
          aria-keyshortcuts={desktop ? 'Escape' : undefined}
          title={desktop ? 'Cancelar (Esc)' : undefined}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button
          className={styles.primary}
          loading={editor.saving}
          aria-keyshortcuts={desktop ? 'Control+Enter' : undefined}
          title={desktop ? 'Guardar cambios (Ctrl+Enter)' : undefined}
          onClick={save}
        >
          Guardar cambios
        </Button>
      </footer>
    </>
  )
}

function SaveFailure({ onRetry }: { onRetry: () => void }): ReactNode {
  return (
    <div role="alert" className={cx(styles.notice, styles.failed)}>
      <span>No se han podido guardar los cambios.</span>
      <button type="button" className={styles.retry} onClick={onRetry}>
        Reintentar
      </button>
    </div>
  )
}
