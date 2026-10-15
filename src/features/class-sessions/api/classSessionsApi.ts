import { apiClient } from '@/shared/api/client'
import type { components, paths } from '@/shared/api/schema'
import type { ClassSession } from '../model/classSession'

export type ClassSessionMonth = components['schemas']['ClassSessionMonth']
export type ClassSessionOverview = components['schemas']['ClassSessionOverview']
export type ClassSessionPage = components['schemas']['ClassSessionPage']
export type ClassSessionEntries = components['schemas']['ClassSessionEntries']
export type ClassSessionSummary = components['schemas']['ClassSessionSummary']
export type StartClassSessionRequest = components['schemas']['StartClassSessionRequest']
export type UpdateClassSessionRequest = components['schemas']['UpdateClassSessionRequest']

export type ClassSessionListQuery = NonNullable<
  paths['/class-sessions']['get']['parameters']['query']
>

export async function listClassSessions(query: ClassSessionListQuery): Promise<ClassSessionPage> {
  const { data } = await apiClient.GET('/class-sessions', { params: { query } })
  return data as ClassSessionPage
}

export async function getActiveClassSession(): Promise<ClassSession | null> {
  const { data } = await apiClient.GET('/class-sessions/active')
  return data ?? null
}

export async function startClassSession(request: StartClassSessionRequest): Promise<ClassSession> {
  const { data } = await apiClient.POST('/class-sessions', { body: request })
  return data as ClassSession
}

export async function updateClassSession(
  id: string,
  request: UpdateClassSessionRequest,
): Promise<ClassSession> {
  const { data } = await apiClient.PATCH('/class-sessions/{id}', {
    params: { path: { id } },
    body: request,
  })
  return data as ClassSession
}

export async function listClassSessionEntries(id: string): Promise<ClassSessionEntries> {
  const { data } = await apiClient.GET('/class-sessions/{id}/entries', {
    params: { path: { id } },
  })
  return data as ClassSessionEntries
}

export async function finishClassSession(id: string): Promise<ClassSession> {
  const { data } = await apiClient.POST('/class-sessions/{id}/finish', {
    params: { path: { id } },
  })
  return data as ClassSession
}

export async function getClassSessionSummary(id: string): Promise<ClassSessionSummary> {
  const { data } = await apiClient.GET('/class-sessions/{id}/summary', {
    params: { path: { id } },
  })
  return data as ClassSessionSummary
}
