import type { ReactNode } from 'react'
import type { Entry } from '../api/entriesApi'

export interface ClassFieldProps {
  value: string | null
  onChange: (classSessionId: string | null) => void
  mode: 'new' | 'edit'
  entry?: Entry
  disabled: boolean
}

export type ClassFieldSlot = (props: ClassFieldProps) => ReactNode
