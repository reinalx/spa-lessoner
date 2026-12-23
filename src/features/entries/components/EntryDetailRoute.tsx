import { useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { DESKTOP_QUERY, LoadFailure, useMediaQuery } from '@/shared/ui'
import { useCloseEntryDetail } from '../hooks/useCloseEntryDetail'
import { useEntryDetail } from '../hooks/useEntryDetail'
import { useEntryDetailKeys } from '../hooks/useEntryDetailKeys'
import type { EntryClassSlot } from '../model/entryClassSlot'
import type { EntryReviewSlot } from '../model/entryReviewSlot'
import { EntryDetailContent } from './EntryDetailContent'
import { HeaderButton } from './EntryDetailHeader'
import { EntryDetailFrame } from './EntryDetailFrame'
import { EntryDetailSkeleton } from './EntryDetailSkeleton'
import styles from './EntryDetail.module.css'

interface EntryDetailRouteProps {
  renderClass?: EntryClassSlot
  renderReview?: EntryReviewSlot
}

export function EntryDetailRoute({ renderClass, renderReview }: EntryDetailRouteProps) {
  const { id = '' } = useParams()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const navigate = useNavigate()
  const { search } = useLocation()
  const query = useEntryDetail(id)
  const { data } = query
  const gone = query.error?.code === 'ENTRY_NOT_FOUND'

  const close = useCloseEntryDetail()

  useEffect(() => {
    if (gone) void navigate({ pathname: '/', search }, { replace: true })
  }, [gone, navigate, search])

  useEntryDetailKeys({ enabled: !data, desktop, onEscape: close })

  if (data) {
    return (
      <EntryDetailContent
        key={id}
        detail={data}
        desktop={desktop}
        renderClass={renderClass}
        renderReview={renderReview}
      />
    )
  }
  return (
    <EntryDetailFrame desktop={desktop} entryId={id} label="Detalle de la entrada" onClose={close}>
      {query.isError && !gone ? (
        <>
          <header className={styles.header} data-swipe-area="">
            <span />
            <HeaderButton
              icon="close"
              label="Cerrar"
              shortcut={desktop ? 'Esc' : undefined}
              onClick={close}
            />
          </header>
          <div className={styles.body}>
            <LoadFailure
              variant="block"
              message="No se ha podido cargar la entrada"
              onRetry={() => {
                void query.refetch()
              }}
            />
          </div>
        </>
      ) : (
        <EntryDetailSkeleton desktop={desktop} onClose={close} />
      )}
    </EntryDetailFrame>
  )
}
