import { Button, Icon } from '@/shared/ui'
import { useNewTagSheet } from '../hooks/useNewTagSheet'
import { useTags } from '../hooks/useTags'

export function NewTagButton() {
  const tags = useTags()
  const { show } = useNewTagSheet()

  if (!tags.data?.length) return null

  return (
    <Button onClick={show}>
      <Icon name="add" size={18} strokeWidth={2.5} />
      Nueva
    </Button>
  )
}
