import { useRef, useState, type SubmitEvent } from 'react'
import { Button, PasswordField, TextField } from '@/shared/ui'
import { useCountdown } from '../hooks/useCountdown'
import { useLogIn } from '../hooks/useLogIn'
import { lockMinutes } from '../model/countdown'
import { loginFailure } from '../model/loginFailure'
import type { SessionEnd } from '../model/session'
import { LoginNotice, type Notice } from './LoginNotice'
import styles from './LoginForm.module.css'

const ENDED_NOTICES = {
  logout: { kind: 'loggedOut' },
  expiry: { kind: 'expired' },
} as const satisfies Record<SessionEnd, Notice>

export function LoginForm({ endedBy }: { endedBy?: SessionEnd }) {
  const logIn = useLogIn()
  const lock = useCountdown()
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [missing, setMissing] = useState({ username: false, password: false })
  const [notice, setNotice] = useState<Notice | null>(endedBy ? ENDED_NOTICES[endedBy] : null)

  const locked = lock.secondsLeft > 0
  const visibleNotice = notice?.kind === 'locked' && !locked ? null : notice

  const showFailure = (error: unknown) => {
    const failure = loginFailure(error)
    if (failure.kind === 'invalid') {
      setNotice({ kind: 'invalid' })
      setPassword('')
      passwordRef.current?.focus()
    } else if (failure.kind === 'locked') {
      setNotice({ kind: 'locked', minutes: lockMinutes(failure.retryAfterSeconds) })
      setPassword('')
      lock.start(failure.retryAfterSeconds)
    } else {
      setNotice({ kind: failure.kind })
    }
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (logIn.isPending || locked) return

    const blank = { username: username.trim() === '', password: password === '' }
    setMissing(blank)
    if (blank.username || blank.password) {
      ;(blank.username ? usernameRef : passwordRef).current?.focus()
      return
    }

    setNotice(null)
    logIn.mutate({ username, password }, { onError: showFailure })
  }

  return (
    <form className={styles.card} onSubmit={submit} noValidate>
      <h1 className={styles.title}>Entra en tu cuaderno</h1>
      {visibleNotice && <LoginNotice notice={visibleNotice} secondsLeft={lock.secondsLeft} />}
      <TextField
        ref={usernameRef}
        label="Usuario"
        name="username"
        value={username}
        error={missing.username ? 'Escribe tu usuario' : undefined}
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        maxLength={100}
        onChange={(event) => {
          setUsername(event.target.value)
          setMissing((current) => ({ ...current, username: false }))
        }}
      />
      <PasswordField
        ref={passwordRef}
        label="Contraseña"
        name="password"
        value={password}
        error={missing.password ? 'Escribe tu contraseña' : undefined}
        autoComplete="current-password"
        enterKeyHint="go"
        maxLength={72}
        onChange={(event) => {
          setPassword(event.target.value)
          setMissing((current) => ({ ...current, password: false }))
        }}
      />
      <Button type="submit" size="large" fullWidth loading={logIn.isPending} disabled={locked}>
        {logIn.isPending ? 'Entrando…' : 'Entrar'}
      </Button>
    </form>
  )
}
