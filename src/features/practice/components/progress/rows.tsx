import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { entryDetailFromPractice, entryDetailPath } from '@/features/entries'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import { cx, HighlightedText, Icon } from '@/shared/ui'
import type { PastTest, PracticeEntry } from '../../api/practiceProgressApi'
import { masteredDetail, pastTestDay, pastTestDetail } from '../../model/progressView'
import { practiceTestResultPath } from '../../paths'
import styles from './progress.module.css'

export function RowList({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <ul aria-label={label} className={styles.rows}>
      {children}
    </ul>
  )
}

function Chevron() {
  return (
    <span aria-hidden="true" className={styles.chevron}>
      <Icon name="chevron" size={18} />
    </span>
  )
}

function EntryRow({
  entry,
  detail,
  children,
}: {
  entry: PracticeEntry
  detail: string
  children?: ReactNode
}) {
  return (
    <li>
      <Link
        to={entryDetailPath(entry.entryId)}
        state={entryDetailFromPractice}
        className={cx(styles.row, styles.entryRow)}
      >
        <span className={styles.texts}>
          <span className={styles.sentence}>
            <HighlightedText
              text={entry.sentence}
              ranges={entry.changes}
              markClassName={styles.mark}
            />
          </span>
          <span className={styles.note}>{detail}</span>
        </span>
        {children}
        <Chevron />
      </Link>
    </li>
  )
}

export function StrugglingRow({ entry }: { entry: PracticeEntry }) {
  const { level, wrongAnswers } = entry.review

  return (
    <EntryRow entry={entry} detail={`Nivel ${level.toString()}`}>
      <span className={styles.fails}>
        <span className={styles.failsCount}>{wrongAnswers}</span>{' '}
        <span className={styles.failsLabel}>{wrongAnswers === 1 ? 'fallo' : 'fallos'}</span>
      </span>
    </EntryRow>
  )
}

export function MasteredRow({ entry }: { entry: PracticeEntry }) {
  return (
    <EntryRow entry={entry} detail={masteredDetail(entry.review, deviceTimeZone(), new Date())} />
  )
}

export function PastTestRow({ test }: { test: PastTest }) {
  return (
    <li>
      <Link to={practiceTestResultPath(test.id)} className={cx(styles.row, styles.testRow)}>
        <span className={styles.score}>
          {test.scorePercentage}
          <span className={styles.percent}>%</span>
        </span>
        <span className={styles.testTexts}>
          <span className={styles.day}>
            {pastTestDay(test.finishedAt, deviceTimeZone(), new Date())}
            {test.status === 'ABANDONED' && <span className={styles.chip}>Incompleto</span>}
          </span>
          <span className={styles.note}>{pastTestDetail(test)}</span>
        </span>
        <Chevron />
      </Link>
    </li>
  )
}
