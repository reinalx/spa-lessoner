import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { server } from '@/shared/test/server'
import { App } from './App'

describe('App', () => {
  it('opens on the entries section', async () => {
    server.use(authHandlers.signedIn(), classSessionHandlers.none())

    render(<App />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Registros' })).toBeInTheDocument()
  })
})
