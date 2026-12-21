import type {
  PracticeAnswerRequest,
  PracticeAnswerResult,
  PracticeQuestion,
} from '../api/practiceTestsApi'

export interface PracticeSession {
  stage: 'answering' | 'retry' | 'hint'
  values: string[]
  gap: number
  request: PracticeAnswerRequest | null
  failed: boolean
  result: PracticeAnswerResult | null
}

export type PracticeSessionEvent =
  | { type: 'typed'; value: string }
  | { type: 'gapFilled'; value: string }
  | { type: 'sent'; request: PracticeAnswerRequest }
  | { type: 'failed' }
  | { type: 'resolved'; result: PracticeAnswerResult }
  | { type: 'hintRequested' }
  | { type: 'reset' }

const START: PracticeSession = {
  stage: 'answering',
  values: [],
  gap: 0,
  request: null,
  failed: false,
  result: null,
}

export function initialSession(question: PracticeQuestion): PracticeSession {
  return question.state === 'WRITE_FAILED' ? { ...START, stage: 'retry' } : START
}

function withValue(session: PracticeSession, value: string): string[] {
  const values = [...session.values]
  values[session.gap] = value
  return values
}

export function practiceSessionReducer(
  session: PracticeSession,
  event: PracticeSessionEvent,
): PracticeSession {
  switch (event.type) {
    case 'typed':
      return { ...session, values: withValue(session, event.value) }
    case 'gapFilled':
      return { ...session, values: withValue(session, event.value), gap: session.gap + 1 }
    case 'sent':
      return { ...session, request: event.request, failed: false }
    case 'failed':
      return { ...session, failed: true }
    case 'resolved':
      return event.result.outcome === 'RETRY'
        ? { ...START, stage: 'retry' }
        : { ...session, failed: false, result: event.result }
    case 'hintRequested':
      return { ...START, stage: 'hint' }
    case 'reset':
      return START
  }
}
