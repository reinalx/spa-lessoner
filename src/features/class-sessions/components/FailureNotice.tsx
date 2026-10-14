import { Alert } from '@/shared/ui'

export type FormFailure = 'offline' | 'unexpected'

interface FailureNoticeProps {
  failure: FormFailure
  messages: Record<FormFailure, string>
}

export function FailureNotice({ failure, messages }: FailureNoticeProps) {
  return <Alert icon={failure === 'offline' ? 'offline' : 'alert'}>{messages[failure]}</Alert>
}
