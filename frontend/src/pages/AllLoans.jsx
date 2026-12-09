// Consulta general de préstamos para el Administrador
import { useEffect, useState } from 'react'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import LoanCard from '../components/LoanCard'
import Segmented from '../components/Segmented'
import EmptyState from '../components/EmptyState'

const FILTROS = [
  ['', 'Todos'],
  ['PENDIENTE', 'Pendientes'],
  ['AUTORIZADO', 'Autorizados'],
  ['ENTREGADO', 'Entregados'],
  ['VENCIDO', 'Vencidos'],
  ['DEVUELTO', 'Devueltos'],
  ['RECHAZADO', 'Rechazados'],
  ['CANCELADO', 'Cancelados'],
]

export default function AllLoans() {
  const [estado, setEstado] = useState('')
  const [prestamos, setPrestamos] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/prestamos', { params: { estado: estado || undefined } })
      .then((r) => setPrestamos(r.data))
      .catch((e) => setError(mensajeError(e)))
  }, [estado])

  return (
    <div>
      <div className="page-title">
        <h1>Préstamos</h1>
        <p>Todos los préstamos del sistema</p>
      </div>
      <Segmented etiqueta="Filtrar por estado" opciones={FILTROS} valor={estado} onChange={setEstado} />
      <Alert onClose={() => setError('')}>{error}</Alert>
      {prestamos.length === 0 && <EmptyState icono="list" titulo="Sin préstamos">No hay préstamos con este estado.</EmptyState>}
      <div className="loan-list">
        {prestamos.map((p) => (
          <LoanCard key={p.id} prestamo={p} />
        ))}
      </div>
    </div>
  )
}
