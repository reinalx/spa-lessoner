import { useEffect } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { useToast } from '@/shared/ui'

/** Offers to reload when a new version of the app has been downloaded. */
export function UpdatePrompt() {
  const toast = useToast()
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    if (!needRefresh) return
    toast.show({
      message: 'Hay una versión nueva de Lessoner',
      persistent: true,
      action: {
        label: 'Actualizar',
        onClick: () => {
          void updateServiceWorker()
        },
      },
    })
  }, [needRefresh, toast, updateServiceWorker])

  return null
}
