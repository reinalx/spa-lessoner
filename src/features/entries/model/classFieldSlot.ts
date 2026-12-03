import type { ReactNode } from 'react'
import type { Entry } from '../api/entriesApi'
import type { EntryDraft } from './entryDraft'

export const NEW_CLASS_SESSION = 'new-class-session'

export type PrepareClass = (draft: EntryDraft) => Promise<EntryDraft>

export interface ClassFieldProps {
  value: string | null
  onChange: (classSessionId: string | null) => void
  mode: 'new' | 'edit'
  entry?: Entry
  disabled: boolean
  layout?: 'sheet' | 'dialog'
}

export type ClassFieldSlot = (props: ClassFieldProps) => ReactNode
