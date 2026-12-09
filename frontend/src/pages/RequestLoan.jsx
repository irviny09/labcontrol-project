// T7.04 — Solicitud de préstamo (POST /api/prestamos)
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import EmptyState from '../components/EmptyState'
import { minimoDatetimeLocal } from '../utils/format'

export default function RequestLoan() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [disponibles, setDisponibles] = useState([])
  const [seleccion, setSeleccion] = useState(() => (params.get('recurso') ? [Number(params.get('recurso'))] : []))
  const [busqueda, setBusqueda] = useState('')
  const [fecha, setFecha] = useState('')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    // Solo se listan recursos que realmente se pueden solicitar (RB-01, RB-04, RB-08)
    api.get('/recursos', { params: { disponibles: 'true' } }).then((r) => setDisponibles(r.data)).catch((e) => setError(mensajeError(e)))
  }, [])

  const visibles = useMemo(() => {
    const q = busqueda.toLowerCase()
    return disponibles.filter((r) => !q || `${r.codigo} ${r.nombre} ${r.categoria?.nombre}`.toLowerCase().includes(q))
  }, [disponibles, busqueda])

  const alternar = (id) => setSeleccion((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  async function enviar(e) {
    e.preventDefault()
    setError('')
    if (!seleccion.length) return setError('Selecciona al menos un recurso')
    if (!fecha || new Date(fecha) <= new Date()) return setError('La fecha de devolución debe ser posterior a hoy (RB-07)')
    setEnviando(true)
    try {
      const { data } = await api.post('/prestamos', {
        recursoIds: seleccion,
        fechaDevolucionEstimada: new Date(fecha).toISOString(),
        motivo: motivo || undefined,
      })
      navigate('/mis-prestamos', {
        state: {
          mensaje:
            data.estado === 'AUTORIZADO'
              ? `Solicitud #${data.id} autorizada automáticamente. Recoge el equipo con el Encargado.`
              : `Solicitud #${data.id} enviada. Queda pendiente de autorización de tu docente.`,
        },
      })
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <div className="page-title">
        <h1>Solicitar préstamo</h1>
        <p>
          {usuario.rol === 'ALUMNO'
            ? 'Tu docente autorizará la solicitud antes de que recojas el equipo.'
            : 'Como docente, tu solicitud se autoriza al instante si los equipos están disponibles.'}
        </p>
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>

      <form onSubmit={enviar} className="grid-sidebar">
        <div className="card">
          <div className="page-head">
            <h3>Equipos disponibles</h3>
            <div className="search" style={{ flex: '0 1 260px' }}>
              <Icon name="search" />
              <input type="search" placeholder="Buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} aria-label="Buscar equipos" />
            </div>
          </div>
          {visibles.length === 0 && <EmptyState icono="box" titulo="No hay equipos disponibles" />}
          <div className="selector">
            {visibles.map((r) => (
              <label key={r.id} className={`selector-item ${seleccion.includes(r.id) ? 'activo' : ''}`}>
                <input type="checkbox" checked={seleccion.includes(r.id)} onChange={() => alternar(r.id)} />
                <span className="check-circle"><Icon name="check" strokeWidth="3" /></span>
                <div>
                  <b>{r.nombre}</b>
                  <div className="muted small">
                    <code>{r.codigo}</code> · {r.categoria?.nombre} · {r.ubicacion}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="card sticky">
          <h3>Detalles</h3>
          <p className="muted small" style={{ marginBottom: '1rem' }}>
            {seleccion.length === 0 ? 'Ningún equipo seleccionado' : `${seleccion.length} ${seleccion.length === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}`}
          </p>
          <label>
            Fecha y hora estimada de devolución
            <input type="datetime-local" required min={minimoDatetimeLocal()} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </label>
          <label>
            Motivo / materia
            <textarea rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. Práctica de redes, grupo 5A" />
          </label>
          <button className="btn btn-block" disabled={enviando || seleccion.length === 0}>
            {enviando ? 'Enviando…' : 'Enviar solicitud'}
          </button>
        </div>
      </form>
    </div>
  )
}
