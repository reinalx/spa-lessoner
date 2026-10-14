import { apiClient } from '@/shared/api/client'
import type { components } from '@/shared/api/schema'
import { anonymousSession, isSessionEnded, type Session } from '../model/session'

export type LoginCredentials = components['schemas']['LoginRequest']

export async function checkSession(): Promise<Session> {
  try {
    await apiClient.GET('/auth/me')
    return { status: 'authenticated' }
  } catch (error) {
    if (isSessionEnded(error)) {
      return anonymousSession(error)
    }
    throw error
  }
}

export async function logIn(credentials: LoginCredentials): Promise<void> {
  await apiClient.POST('/auth/login', { body: credentials })
}

export async function logOut(): Promise<void> {
  await apiClient.POST('/auth/logout')
}
