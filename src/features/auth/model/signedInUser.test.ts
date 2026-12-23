import { afterEach, describe, expect, it, vi } from 'vitest'
import { rememberSignedInUser, signedInUser } from './signedInUser'

describe('signedInUser', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('is unknown until someone logs in', () => {
    expect(signedInUser()).toBeNull()
  })

  it('is the last one who logged in, written as the server compares it', () => {
    rememberSignedInUser('luis')
    rememberSignedInUser('  Ana ')

    expect(signedInUser()).toBe('ana')
  })

  it('forgets the previous user when the new one cannot be stored', () => {
    rememberSignedInUser('ana')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError')
    })

    rememberSignedInUser('luis')

    expect(signedInUser()).toBeNull()
  })
})
