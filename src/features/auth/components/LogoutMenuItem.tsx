import { Icon, MenuItem } from '@/shared/ui'
import { useLogOut } from '../hooks/useLogOut'

export function LogoutMenuItem({ onFailure }: { onFailure: () => void }) {
  const logOut = useLogOut()

  return (
    <MenuItem
      icon={<Icon name="logout" />}
      label="Cerrar sesión"
      description="Solo en este dispositivo"
      busy={logOut.isPending}
      onClick={() => {
        logOut.mutate(undefined, { onError: onFailure })
      }}
    />
  )
}
