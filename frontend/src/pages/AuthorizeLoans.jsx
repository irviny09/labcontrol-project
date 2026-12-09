// T7.05 — Autorización de solicitudes por el Docente (PATCH /api/prestamos/:id/autorizar | rechazar)
import { useCallback, useEffect, useState } from 'react'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import LoanCard from '../components/LoanCard'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { AnimatePresence } from 'motion/react'

export default function AuthorizeLoans() {
  const [pendientes, setPendientes] = useState([])
  const [historial, setHistorial] = useState([])
  const [rechazo, setRechazo] = useState(null) // { prestamo, motivo }
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const cargar = useCallback(() => {
    api.get('/prestamos', { params: { ambito: 'alumnos', estado: 'PENDIENTE' } })
      .then((r) => setPendientes(r.data))
      .catch((e) => setError(mensajeError(e)))
    api.get('/prestamos', { params: { ambito: 'alumnos' } })
      .then((r) => setHistorial(r.data.filter((p) => p.estado !== 'PENDIENTE').slice(0, 10)))
      .catch(() => {})
  }, [])

  useEffect(cargar, [cargar])

  async function autorizar(p) {
    setError('')
    try {
      await api.patch(`/prestamos/${p.id}/autorizar`)
      setExito(`Solicitud #${p.id} autorizada`)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  async function rechazar(e) {
    e.preventDefault()
    try {
      await api.patch(`/prestamos/${rechazo.prestamo.id}/rechazar`, { motivoRechazo: rechazo.motivo || undefined })
      setExito(`Solicitud #${rechazo.prestamo.id} rechazada`)
      setRechazo(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  return (
    <div>
      <div className="page-title">
        <h1>Autorizaciones</h1>
        <p>Solicitudes de préstamo de tus alumnos asignados</p>
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert tipo="exito" onClose={() => setExito('')}>{exito}</Alert>

      <h2 style={{ marginTop: '.5rem' }}>Pendientes <span className="muted">{pendientes.length}</span></h2>
      {pendientes.length === 0 && <EmptyState icono="checkSeal" titulo="Todo revisado">No tienes solicitudes pendientes.</EmptyState>}
      <div className="loan-list">
        <AnimatePresence initial={false}>
        {pendientes.map((p) => (
          <LoanCard key={p.id} prestamo={p}>
            <button className="btn btn-sm btn-danger" onClick={() => setRechazo({ prestamo: p, motivo: '' })}>Rechazar</button>
            <button className="btn btn-sm" onClick={() => autorizar(p)}>Autorizar</button>
          </LoanCard>
        ))}
        </AnimatePresence>
      </div>

      {historial.length > 0 && (
        <>
          <h2>Resueltas recientemente</h2>
          <div className="loan-list">
            {historial.map((p) => (
              <LoanCard key={p.id} prestamo={p} />
            ))}
          </div>
        </>
      )}

      <AnimatePresence>
      {rechazo && (
        <Modal key="rechazo" titulo={`Rechazar solicitud #${rechazo.prestamo.id}`} onClose={() => setRechazo(null)}>
          <form onSubmit={rechazar}>
            <label>
              Motivo del rechazo (opcional)
              <textarea rows="3" value={rechazo.motivo} onChange={(e) => setRechazo({ ...rechazo, motivo: e.target.value })} />
            </label>
            <button className="btn btn-solid-danger">Rechazar solicitud</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>
    </div>
  )
}
