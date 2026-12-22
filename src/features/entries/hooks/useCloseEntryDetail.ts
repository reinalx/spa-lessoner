import { useLocation, useNavigate } from 'react-router'
import { openedFromResult } from '../model/detailOrigin'

export function useCloseEntryDetail(): () => void {
  const navigate = useNavigate()
  const location = useLocation()

  return () => {
    if (openedFromResult(location.state)) void navigate(-1)
    else void navigate({ pathname: '/', search: location.search })
  }
}
