import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { entryReview } from '../testing/practiceProgressHandlers'
import { entryReviewSlot } from './entryReviewSlot'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-16T12:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
})

const block = () => screen.getByRole('region', { name: 'Repaso de esta entrada' })

describe('ReviewBlock', () => {
  it('shows the level, when it comes back and the answers', () => {
    render(
      entryReviewSlot({
        review: entryReview({
          dueAt: '2026-12-16T00:00:00Z',
          correctAnswers: 4,
          wrongAnswers: 5,
        }),
      }),
    )

    expect(block()).toHaveTextContent('RepasoNivel 1 de 5Le tocaHoy4 aciertos5 fallos')
  })

  it('shows an entry never reviewed as new', () => {
    render(entryReviewSlot({ review: null }))

    expect(block()).toHaveTextContent('RepasoNuevaLe tocaHoyAún no la has repasado')
  })

  it('shows nothing but a placeholder until the detail arrives', () => {
    render(entryReviewSlot({ review: undefined }))

    expect(screen.queryByRole('region')).not.toBeInTheDocument()
    expect(screen.queryByText('Nueva')).not.toBeInTheDocument()
  })
})
