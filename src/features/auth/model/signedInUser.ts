const STORAGE_KEY = 'lessoner.auth.user'

export function rememberSignedInUser(username: string): void {
  try {
    // Removed first: if there is no space to store the new one, the previous user must not remain.
    localStorage.removeItem(STORAGE_KEY)
    localStorage.setItem(STORAGE_KEY, username.trim().toLowerCase())
  } catch {
    // Without storage there are no drafts to keep apart either.
  }
}

export function signedInUser(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}
