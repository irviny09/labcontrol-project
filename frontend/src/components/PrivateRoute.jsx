// Ruta protegida (T7.08): exige sesión y, opcionalmente, ciertos roles
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import EmptyState from './EmptyState'
import { ROL_LABEL } from '../utils/format'

export default function PrivateRoute({ roles, children }) {
  const { usuario, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <p className="centrado muted" style={{ paddingTop: '30vh' }}>Cargando…</p>
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="card">
        <EmptyState icono="slash" titulo="Acceso denegado">
          Tu rol ({ROL_LABEL[usuario.rol]}) no tiene permiso para ver esta sección.
        </EmptyState>
      </div>
    )
  }
  return children
}
