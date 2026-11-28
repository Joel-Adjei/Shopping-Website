import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'
import BrandLoader from './BrandLoader'

// Sends signed-out visitors to the login page. This is only a convenience: the real
// protection is Postgres row-level security, which returns no orders to non-admins.
export default function AdminRoute({ children }: { children: ReactNode }) {
  const initialized = useAuthStore((state) => state.initialized)
  const session = useAuthStore((state) => state.session)

  if (!initialized) {
    return (
      <main className="px-5">
        <BrandLoader variant="section" />
      </main>
    )
  }
  if (!session) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}
