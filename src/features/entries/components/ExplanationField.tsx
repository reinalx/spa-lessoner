import type { Ref } from 'react'
import { TextArea } from '@/shared/ui'

interface ExplanationFieldProps {
  ref?: Ref<HTMLTextAreaElement>
  value: string
  error?: string
  optional?: boolean
  onChange: (value: string) => void
}

export function ExplanationField({
  ref,
  value,
  error,
  optional = true,
  onChange,
}: ExplanationFieldProps) {
  return (
    <TextArea
      ref={ref}
      label="Explicación"
      name="explanation"
      optional={optional}
      value={value}
      error={error}
      maxLength={2000}
      onChange={(event) => {
        onChange(event.target.value)
      }}
    />
  )
}
