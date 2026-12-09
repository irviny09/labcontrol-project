// Rutas de la aplicación con protección por rol (T7.08)
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import PrivateRoute from './components/PrivateRoute'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import RequestLoan from './pages/RequestLoan'
import MyLoans from './pages/MyLoans'
import AuthorizeLoans from './pages/AuthorizeLoans'
import Deliveries from './pages/Deliveries'
import AllLoans from './pages/AllLoans'
import Admin from './pages/Admin'

export default function App() {
  const { usuario } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={usuario ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/registro" element={usuario ? <Navigate to="/" replace /> : <Register />} />
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="inventario" element={<Inventory />} />
        <Route path="solicitar" element={<PrivateRoute roles={['ALUMNO', 'DOCENTE']}><RequestLoan /></PrivateRoute>} />
        <Route path="mis-prestamos" element={<PrivateRoute roles={['ALUMNO', 'DOCENTE']}><MyLoans /></PrivateRoute>} />
        <Route path="autorizaciones" element={<PrivateRoute roles={['DOCENTE']}><AuthorizeLoans /></PrivateRoute>} />
        <Route path="entregas" element={<PrivateRoute roles={['ENCARGADO']}><Deliveries /></PrivateRoute>} />
        <Route path="prestamos" element={<PrivateRoute roles={['ADMINISTRADOR']}><AllLoans /></PrivateRoute>} />
        <Route path="admin" element={<PrivateRoute roles={['ADMINISTRADOR']}><Admin /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
