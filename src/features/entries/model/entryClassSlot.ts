import type { ReactNode } from 'react'
import type { components } from '@/shared/api/schema'

type ClassSession = components['schemas']['ClassSession']

export interface EntryClassProps {
  classSession: ClassSession | null | undefined
}

export type EntryClassSlot = (props: EntryClassProps) => ReactNode
