import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

describe('sections not available yet', () => {
  it.each([
    [
      '/metricas',
      'Métricas',
      'Aquí verás qué tipo de error repites más y cómo evolucionan tus errores con el tiempo.',
    ],
    ['/etiquetas', 'Etiquetas', 'Aquí podrás crear, renombrar y eliminar tus etiquetas.'],
  ])('says what %s will have, without jargon or icon', async (path, title, description) => {
    server.use(
      authHandlers.signedIn(),
      classSessionHandlers.none(),
      entriesHandlers.pendingCount(0),
    )
    renderRoutes(routes, path)

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    const section = screen.getByRole('region', { name: 'Todavía no está disponible' })
    expect(section).toHaveTextContent(description)
    expect(section.querySelector('svg')).toBeNull()
    expect(screen.queryByText(/MVP|historias|Muy pronto/)).not.toBeInTheDocument()
  })
})
