import type { ReactNode } from 'react'
import type { components } from '@/shared/api/schema'

export interface EntryReviewProps {
  review: components['schemas']['EntryReview'] | null | undefined
}

export type EntryReviewSlot = (props: EntryReviewProps) => ReactNode
