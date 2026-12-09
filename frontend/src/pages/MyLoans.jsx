// Consulta de las solicitudes y préstamos propios (GET /api/prestamos)
import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import LoanCard from '../components/LoanCard'
import Segmented from '../components/Segmented'
import EmptyState from '../components/EmptyState'
import { AnimatePresence } from 'motion/react'

const FILTROS = [
  ['', 'Todos'],
  ['PENDIENTE', 'Pendientes'],
  ['AUTORIZADO', 'Autorizados'],
  ['ENTREGADO', 'En préstamo'],
  ['VENCIDO', 'Vencidos'],
  ['DEVUELTO', 'Devueltos'],
  ['RECHAZADO', 'Rechazados'],
]

export default function MyLoans() {
  const location = useLocation()
  const [prestamos, setPrestamos] = useState([])
  const [estado, setEstado] = useState('')
  const [error, setError] = useState('')
  const [exito, setExito] = useState(location.state?.mensaje || '')

  const cargar = useCallback(() => {
    api
      .get('/prestamos', { params: { ambito: 'mios', estado: estado || undefined } })
      .then((r) => setPrestamos(r.data))
      .catch((e) => setError(mensajeError(e)))
  }, [estado])

  useEffect(cargar, [cargar])

  async function cancelar(p) {
    if (!window.confirm(`¿Cancelar la solicitud #${p.id}?`)) return
    try {
      await api.patch(`/prestamos/${p.id}/cancelar`)
      setExito(`Solicitud #${p.id} cancelada`)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  return (
    <div>
      <div className="page-title">
        <h1>Mis préstamos</h1>
        <p>Tus solicitudes y los equipos que tienes en préstamo</p>
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert tipo="exito" onClose={() => setExito('')}>{exito}</Alert>
      <Segmented etiqueta="Filtrar por estado" opciones={FILTROS} valor={estado} onChange={setEstado} />
      {prestamos.length === 0 && <EmptyState icono="list" titulo="Nada por aquí">No hay préstamos en esta vista.</EmptyState>}
      <div className="loan-list">
        <AnimatePresence initial={false}>
        {prestamos.map((p) => (
          <LoanCard key={p.id} prestamo={p} mostrarSolicitante={false}>
            {['PENDIENTE', 'AUTORIZADO'].includes(p.estado) && (
              <button className="btn btn-sm btn-danger" onClick={() => cancelar(p)}>Cancelar solicitud</button>
            )}
          </LoanCard>
        ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
