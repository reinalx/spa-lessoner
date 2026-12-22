import { apiClient } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'

export type PracticeTest = components['schemas']['PracticeTest']
export type PracticeQuestion = components['schemas']['PracticeQuestion']
export type PracticeAnswerRequest = components['schemas']['PracticeAnswerRequest']
export type PracticeAnswerResult = components['schemas']['PracticeAnswerResult']
export type PracticeResult = components['schemas']['PracticeTestResult']
export type PracticeAnswer = components['schemas']['PracticeTestAnswer']

function required<T>(data: T | undefined): T {
  if (data === undefined) throw new Error('The practice API answered without a body')
  return data
}

export async function startPracticeTest(timeZone: string): Promise<PracticeTest> {
  const { data } = await apiClient.POST('/practice/tests', { body: { timeZone } })
  return required(data)
}

export async function getPracticeTest(id: string): Promise<PracticeTest> {
  const { data } = await apiClient.GET('/practice/tests/{id}', { params: { path: { id } } })
  return required(data)
}

export async function getPracticeResult(id: string): Promise<PracticeResult> {
  const { data } = await apiClient.GET('/practice/tests/{id}/result', {
    params: { path: { id } },
  })
  return required(data)
}

export async function answerPracticeQuestion(
  id: string,
  questionId: string,
  body: PracticeAnswerRequest,
): Promise<PracticeAnswerResult> {
  const { data } = await apiClient.POST('/practice/tests/{id}/questions/{questionId}/answers', {
    params: { path: { id, questionId } },
    body,
  })
  return required(data)
}

export async function abandonPracticeTest(id: string): Promise<PracticeTest> {
  const { data } = await apiClient.POST('/practice/tests/{id}/abandon', {
    params: { path: { id } },
  })
  return required(data)
}
