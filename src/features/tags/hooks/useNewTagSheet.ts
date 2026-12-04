import { useSearchParams } from 'react-router'

const PARAM = 'nueva'

// In the URL because the button that opens the sheet lives in the app header, not in the page.
export function useNewTagSheet() {
  const [params, setParams] = useSearchParams()
  const set = (open: boolean) => {
    setParams(open ? { [PARAM]: '' } : {}, { replace: true })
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
