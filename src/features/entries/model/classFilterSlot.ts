import type { ReactNode } from 'react'

export interface ClassFilterProps {
  value: string | null
  onChange: (classSession: string | null) => void
}

export interface ClassFilterValueProps {
  value: string
  onMissing: () => void
}

export interface ClassFilterSlot {
  field: (props: ClassFilterProps) => ReactNode
  menu: (props: ClassFilterProps) => ReactNode
  value: (props: ClassFilterValueProps) => ReactNode
}
