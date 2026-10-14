import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/api/ApiError'
import { server } from '@/shared/test/server'
import { authHandlers } from '../testing/authHandlers'
import { checkSession, logIn, logOut } from './authApi'

describe('checkSession', () => {
  it('is authenticated when the backend answers 204', async () => {
    server.use(authHandlers.signedIn())

    await expect(checkSession()).resolves.toEqual({ status: 'authenticated' })
  })

  it('is anonymous, without a reason, when there is no session', async () => {
    server.use(authHandlers.signedOut())

    await expect(checkSession()).resolves.toEqual({ status: 'anonymous' })
  })

  it('is anonymous, ended by expiry, when the session no longer works', async () => {
    server.use(authHandlers.sessionExpired())

    await expect(checkSession()).resolves.toEqual({ status: 'anonymous', endedBy: 'expiry' })
  })

  it('throws when the server fails', async () => {
    server.use(authHandlers.sessionUnavailable())

    await expect(checkSession()).rejects.toBeInstanceOf(ApiError)
  })
})

describe('logIn and logOut', () => {
  it('send the credentials as the body of the login', async () => {
    let received: unknown
    server.use(
      authHandlers.logInAccepted((credentials) => {
        received = credentials
      }),
    )

    await logIn({ username: 'lessoner', password: 'secret' })

    expect(received).toEqual({ username: 'lessoner', password: 'secret' })
  })

  it('throw the problem when the backend rejects them', async () => {
    server.use(authHandlers.logInRejected(), authHandlers.logOutRejected())

    await expect(logIn({ username: 'a', password: 'b' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    })
    await expect(logOut()).rejects.toMatchObject({ status: 403 })
  })

  it('log out with a 204', async () => {
    server.use(authHandlers.logOutAccepted())

    await expect(logOut()).resolves.toBeUndefined()
  })
})
