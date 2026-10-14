import { TextArea, TextField } from '@/shared/ui'
import { NOTE_MAX_LENGTH, TITLE_MAX_LENGTH } from '../model/classSession'

interface ClassSessionFieldsProps {
  title: string
  note: string
  titleExample: string
  onTitleChange: (title: string) => void
  onNoteChange: (note: string) => void
}

export function ClassSessionFields({
  title,
  note,
  titleExample,
  onTitleChange,
  onNoteChange,
}: ClassSessionFieldsProps) {
  return (
    <>
      <TextField
        label="Título"
        optional
        value={title}
        placeholder={titleExample}
        maxLength={TITLE_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="next"
        onChange={(event) => {
          onTitleChange(event.target.value)
        }}
      />
      <TextArea
        label="Nota"
        optional
        value={note}
        maxLength={NOTE_MAX_LENGTH}
        autoComplete="off"
        onChange={(event) => {
          onNoteChange(event.target.value)
        }}
      />
    </>
  )
}
