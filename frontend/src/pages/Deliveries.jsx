// T7.06 — Entregas y devoluciones del Encargado (PATCH /api/prestamos/:id/entregar | devolver)
import { useCallback, useEffect, useState } from 'react'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import LoanCard from '../components/LoanCard'
import Modal from '../components/Modal'
import Segmented from '../components/Segmented'
import EmptyState from '../components/EmptyState'
import { AnimatePresence } from 'motion/react'
import { ESTADO_RECURSO } from '../utils/format'

const PESTANAS = [
  ['AUTORIZADO', 'Por entregar'],
  ['ENTREGADO', 'Por recibir'],
  ['VENCIDO', 'Vencidos'],
  ['DEVUELTO', 'Historial'],
]

export default function Deliveries() {
  const [pestana, setPestana] = useState('AUTORIZADO')
  const [prestamos, setPrestamos] = useState([])
  const [entrega, setEntrega] = useState(null) // { prestamo, nota }
  const [recepcion, setRecepcion] = useState(null) // { prestamo, estados: {id: estado}, nota }
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const cargar = useCallback(() => {
    api.get('/prestamos', { params: { estado: pestana } }).then((r) => setPrestamos(r.data)).catch((e) => setError(mensajeError(e)))
  }, [pestana])

  useEffect(cargar, [cargar])

  async function confirmarEntrega(e) {
    e.preventDefault()
    setError('')
    try {
      await api.patch(`/prestamos/${entrega.prestamo.id}/entregar`, { notaEntrega: entrega.nota || undefined })
      setExito(`Préstamo #${entrega.prestamo.id} entregado`)
      setEntrega(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
      setEntrega(null)
    }
  }

  async function confirmarRecepcion(e) {
    e.preventDefault()
    setError('')
    try {
      const recursos = Object.entries(recepcion.estados).map(([recursoId, estado]) => ({ recursoId: Number(recursoId), estado }))
      await api.patch(`/prestamos/${recepcion.prestamo.id}/devolver`, {
        recursos,
        notaCondicion: recepcion.nota || undefined,
      })
      setExito(`Préstamo #${recepcion.prestamo.id} recibido`)
      setRecepcion(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  const abrirRecepcion = (p) =>
    setRecepcion({ prestamo: p, nota: '', estados: Object.fromEntries(p.recursos.map((r) => [r.id, 'DISPONIBLE'])) })

  return (
    <div>
      <div className="page-title">
        <h1>Entregas y devoluciones</h1>
        <p>Registra lo que sale y lo que regresa al laboratorio</p>
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert tipo="exito" onClose={() => setExito('')}>{exito}</Alert>
      <Segmented etiqueta="Sección" opciones={PESTANAS} valor={pestana} onChange={setPestana} />

      {prestamos.length === 0 && <EmptyState icono="tray" titulo="Todo al día">No hay préstamos en esta sección.</EmptyState>}
      <div className="loan-list">
        <AnimatePresence initial={false}>
        {prestamos.map((p) => (
          <LoanCard key={p.id} prestamo={p}>
            {p.estado === 'AUTORIZADO' && (
              <button className="btn btn-sm" onClick={() => setEntrega({ prestamo: p, nota: '' })}>Registrar entrega</button>
            )}
            {p.estado === 'ENTREGADO' && (
              <button className="btn btn-sm" onClick={() => abrirRecepcion(p)}>Registrar devolución</button>
            )}
          </LoanCard>
        ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
      {entrega && (
        <Modal key="entrega" titulo={`Entregar préstamo #${entrega.prestamo.id}`} onClose={() => setEntrega(null)}>
          <form onSubmit={confirmarEntrega}>
            <p>
              Entregarás {entrega.prestamo.recursos.length} equipo(s) a <b>{entrega.prestamo.solicitante.nombre}</b>.
            </p>
            <label>
              Observaciones de entrega (opcional)
              <input value={entrega.nota} onChange={(e) => setEntrega({ ...entrega, nota: e.target.value })} />
            </label>
            <button className="btn">Confirmar entrega</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>

      <AnimatePresence>
      {recepcion && (
        <Modal key="recepcion" titulo={`Recibir préstamo #${recepcion.prestamo.id}`} onClose={() => setRecepcion(null)}>
          <form onSubmit={confirmarRecepcion}>
            <p className="muted small">Indica en qué condición regresa cada equipo.</p>
            {recepcion.prestamo.recursos.map((r) => (
              <label key={r.id}>
                <span><code>{r.codigo}</code> {r.nombre}</span>
                <select
                  value={recepcion.estados[r.id]}
                  onChange={(e) => setRecepcion({ ...recepcion, estados: { ...recepcion.estados, [r.id]: e.target.value } })}
                >
                  {['DISPONIBLE', 'DANADO', 'MANTENIMIENTO'].map((e) => (
                    <option key={e} value={e}>{ESTADO_RECURSO[e]}</option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Nota de condición {Object.values(recepcion.estados).some((e) => e !== 'DISPONIBLE') ? '(obligatoria)' : '(opcional)'}
              <textarea rows="2" value={recepcion.nota} onChange={(e) => setRecepcion({ ...recepcion, nota: e.target.value })} />
            </label>
            <button className="btn">Confirmar devolución</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>
    </div>
  )
}
