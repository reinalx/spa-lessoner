import { useLocation, useSearchParams } from 'react-router'

const PARAM = 'nueva'

export function useNewTagSheet() {
  const [params, setParams] = useSearchParams()
  const state: unknown = useLocation().state
  const set = (open: boolean) => {
    // The back links of the settings screens read the location state, so it has to survive this replace.
    setParams(open ? { [PARAM]: '' } : {}, { replace: true, state })
  }

  return {
    open: params.has(PARAM),
    show: () => {
      set(true)
    },
    hide: () => {
      set(false)
    },
  }
}
