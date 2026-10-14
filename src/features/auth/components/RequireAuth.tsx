import { Navigate, Outlet } from 'react-router'
import { SessionBoundary } from './SessionBoundary'

export function RequireAuth() {
  return (
    <SessionBoundary>
      {(session) =>
        session.status === 'authenticated' ? <Outlet /> : <Navigate to="/acceso" replace />
      }
    </SessionBoundary>
  )
}
