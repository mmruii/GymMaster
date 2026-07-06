import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

/**
 * Protege rutas que requieren sesión activa.
 * - Sin sesión → redirect /login, guarda el destino en location.state.from
 * - Con sesión pero rol insuficiente → redirect /home
 * - OK → renderiza <Outlet />
 *
 * @param {string[]} [allowedRoles] — roles que pueden acceder. Si no se pasa,
 *   cualquier usuario autenticado puede acceder.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { user, role, loading } = useAuth()
  const location = useLocation()

  // Mientras carga el estado de sesión, no renderizar nada
  if (loading) return null

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}
