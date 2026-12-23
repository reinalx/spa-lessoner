import type { ReactNode } from 'react'
import { Button, cx, Icon } from '@/shared/ui'
import { TagList } from '@/features/tags'
import { useEntryDetailKeys } from '../hooks/useEntryDetailKeys'
import type { EntryDetailView as EntryDetailData } from '../model/entryDetail'
import { dayLabel } from '../model/entryDates'
import { entryKind, type EntryKind } from '../model/entryKind'
import { formatEntryTime } from '../model/entryTime'
import type { EntryClassSlot } from '../model/entryClassSlot'
import type { EntryReviewSlot } from '../model/entryReviewSlot'
import type { EditFocus } from './EntryDetailEditor'
import { CorrectedPhrase } from './CorrectedPhrase'
import { HeaderButton } from './EntryDetailHeader'
import { EntryKindBadge } from './EntryKindBadge'
import text from './entryText.module.css'
import styles from './EntryDetail.module.css'

const CORRECTED_TITLES = {
  error: 'Cómo se dice',
  improvement: 'Cómo sonaría más natural',
} satisfies Record<EntryKind, string>

export interface EntryDetailNavigation {
  canGoPrevious: boolean
  canGoNext: boolean
  onPrevious: () => void
  onNext: () => void
}

interface EntryDetailViewProps {
  detail: EntryDetailData
  desktop: boolean
  navigation: EntryDetailNavigation
  renderClass?: EntryClassSlot
  renderReview?: EntryReviewSlot
  paused: boolean
  notice?: ReactNode
  onClose: () => void
  onEdit: (focus?: EditFocus) => void
  onDelete: () => void
}

export function EntryDetailView({
  detail,
  desktop,
  navigation,
  renderClass,
  renderReview,
  paused,
  notice,
  onClose,
  onEdit,
  onDelete,
}: EntryDetailViewProps) {
  const { entry, classSession } = detail
  const kind = entryKind(entry)

  useEntryDetailKeys({
    enabled: !paused,
    desktop,
    onEscape: onClose,
    onEdit,
    onPrevious: navigation.canGoPrevious ? navigation.onPrevious : undefined,
    onNext: navigation.canGoNext ? navigation.onNext : undefined,
  })

  return (
    <>
      <header className={styles.header} data-swipe-area="">
        <div className={styles.meta}>
          <EntryKindBadge kind={kind} />
          <time className={styles.date} dateTime={entry.occurredAt}>
            {dayLabel(entry.occurredAt, new Date())} · {formatEntryTime(entry.occurredAt)}
          </time>
        </div>
        <div className={styles.nav}>
          <HeaderButton
            icon="back"
            label="Entrada anterior"
            shortcut={desktop ? '←' : undefined}
            disabled={!navigation.canGoPrevious}
            onClick={navigation.onPrevious}
          />
          <HeaderButton
            icon="chevron"
            label="Entrada siguiente"
            shortcut={desktop ? '→' : undefined}
            disabled={!navigation.canGoNext}
            onClick={navigation.onNext}
          />
          <HeaderButton
            icon="close"
            label="Cerrar"
            shortcut={desktop ? 'Esc' : undefined}
            onClick={onClose}
          />
        </div>
      </header>
      <div className={styles.body}>
        <section className={styles.block}>
          <h3 className={styles.title}>Lo que dije</h3>
          <p className={cx(text.said, styles.phrase, text[kind])}>
            {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
          </p>
        </section>
        <section className={styles.block}>
          <h3 className={styles.title}>{CORRECTED_TITLES[kind]}</h3>
          <p className={cx(text.correct, styles.phrase)}>
            <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
          </p>
        </section>
        <section className={styles.block}>
          <h3 className={styles.title}>Explicación</h3>
          {entry.explanation ? (
            <p className={styles.explanation}>{entry.explanation}</p>
          ) : (
            <AddAction
              onClick={() => {
                onEdit('explanation')
              }}
            >
              Añadir explicación
            </AddAction>
          )}
        </section>
        <section className={cx(styles.block, styles.blockTags)}>
          <h3 className={styles.title}>Etiquetas</h3>
          {entry.tags.length > 0 ? (
            <TagList tags={entry.tags} />
          ) : (
            <AddAction
              onClick={() => {
                onEdit('tags')
              }}
            >
              Añadir etiquetas
            </AddAction>
          )}
        </section>
        <div className={styles.cards}>
          {renderReview?.({ review: detail.review })}
          {renderClass?.({ classSession })}
        </div>
      </div>
      <footer className={styles.footer}>
        <Button
          className={styles.primary}
          icon={<Icon name="edit" size={desktop ? 18 : 20} />}
          aria-keyshortcuts={desktop ? 'E' : undefined}
          title={desktop ? 'Editar entrada (E)' : undefined}
          onClick={() => {
            onEdit()
          }}
        >
          Editar entrada
        </Button>
        <Button
          variant="ghost"
          className={styles.delete}
          icon={<Icon name="trash" size={18} />}
          onClick={onDelete}
        >
          {desktop ? 'Eliminar' : 'Eliminar entrada'}
        </Button>
      </footer>
      {notice}
    </>
  )
}

function AddAction({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" className={styles.addAction} onClick={onClick}>
      <Icon name="add" size={16} strokeWidth={2.5} />
      {children}
    </button>
  )
}
