import { LogoutMenuItem } from '@/features/auth'
import { SettingsMenuItem } from '@/features/settings'
import { MenuSeparator } from '@/shared/ui'

export function AccountMenuItems({ close }: { close: () => void }) {
  return (
    <>
      <SettingsMenuItem close={close} />
      <MenuSeparator />
      <LogoutMenuItem onFailure={close} />
    </>
  )
}
