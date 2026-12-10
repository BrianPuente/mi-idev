import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { CargandoPagina } from './ui/index.jsx'

export default function RutaProtegida({ children }) {
  const { user, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <CargandoPagina />
  if (!user) {
    const next = location.pathname + location.search
    return <Navigate to={`/login?next=${encodeURIComponent(next)}`} replace />
  }
  return children ?? <Outlet />
}
