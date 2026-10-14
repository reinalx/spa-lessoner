import type { Ref } from 'react'
import { TextArea } from '@/shared/ui'

interface ExplanationFieldProps {
  ref?: Ref<HTMLTextAreaElement>
  value: string
  error?: string
  onChange: (value: string) => void
}

export function ExplanationField({ ref, value, error, onChange }: ExplanationFieldProps) {
  return (
    <TextArea
      ref={ref}
      label="Explicación"
      name="explanation"
      optional
      value={value}
      error={error}
      maxLength={2000}
      onChange={(event) => {
        onChange(event.target.value)
      }}
    />
  )
}
