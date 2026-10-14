import { http, HttpResponse } from 'msw'
import type { components, operations } from '@/shared/api/schema'

type Problem = components['schemas']['Problem']
type Status<Operation extends keyof operations> = keyof operations[Operation]['responses']

const SESSION_URL = '/api/auth/me'
const LOGIN_URL = '/api/auth/login'
const LOGOUT_URL = '/api/auth/logout'

function noContent() {
  return new HttpResponse(null, { status: 204 })
}

function problem(status: number, code: string, title: string, extra: Partial<Problem> = {}) {
  const body: Problem = { type: 'about:blank', title, status, code, ...extra }
  return HttpResponse.json(body, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

export const authHandlers = {
  signedIn: () => http.get(SESSION_URL, noContent),

  signedOut: () =>
    http.get(SESSION_URL, () =>
      problem(401 satisfies Status<'checkSession'>, 'UNAUTHENTICATED', 'Unauthorized'),
    ),

  sessionExpired: () =>
    http.get(SESSION_URL, () =>
      problem(401 satisfies Status<'checkSession'>, 'SESSION_EXPIRED', 'Unauthorized'),
    ),

  sessionUnavailable: () =>
    http.get(SESSION_URL, () =>
      problem(500 satisfies Status<'checkSession'>, 'INTERNAL_ERROR', 'Error'),
    ),

  logInAccepted: (onRequest?: (credentials: components['schemas']['LoginRequest']) => void) =>
    http.post(LOGIN_URL, async ({ request }) => {
      onRequest?.((await request.json()) as components['schemas']['LoginRequest'])
      return noContent()
    }),

  logInRejected: () =>
    http.post(LOGIN_URL, () =>
      problem(401 satisfies Status<'logIn'>, 'INVALID_CREDENTIALS', 'Unauthorized'),
    ),

  logInLocked: (retryAfterSeconds = 900) =>
    http.post(LOGIN_URL, () => {
      const body: components['schemas']['LoginLockedProblem'] = {
        type: 'about:blank',
        title: 'Too Many Requests',
        status: 429 satisfies Status<'logIn'>,
        code: 'LOGIN_LOCKED',
        details: { retryAfterSeconds },
      }
      return HttpResponse.json(body, {
        status: 429,
        headers: { 'Content-Type': 'application/problem+json' },
      })
    }),

  logInUnavailable: () =>
    http.post(LOGIN_URL, () => problem(500 satisfies Status<'logIn'>, 'INTERNAL_ERROR', 'Error')),

  logInOffline: () => http.post(LOGIN_URL, () => HttpResponse.error()),

  logOutAccepted: () => http.post(LOGOUT_URL, noContent),

  logOutRejected: () =>
    http.post(LOGOUT_URL, () =>
      problem(403 satisfies Status<'logOut'>, 'ACCESS_DENIED', 'Forbidden'),
    ),
}
