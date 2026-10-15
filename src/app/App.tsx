import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { RouterProvider } from 'react-router/dom'
import { ToastProvider } from '@/shared/ui'
import { UpdatePrompt } from './pwa/UpdatePrompt'
import { createQueryClient } from './queryClient'
import { router } from './router'

export function App() {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <UpdatePrompt />
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  )
}
