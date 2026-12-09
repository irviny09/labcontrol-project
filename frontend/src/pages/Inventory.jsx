// T7.03 — Inventario con filtros (GET /api/recursos) + gestión según rol
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import Modal from '../components/Modal'
import ResourceTable from '../components/ResourceTable'
import { ESTADO_RECURSO } from '../utils/format'

const VACIO = { codigo: '', nombre: '', descripcion: '', numeroSerie: '', ubicacion: '', notas: '', categoriaId: '' }

export default function Inventory() {
  const { usuario } = useAuth()
  const esAdmin = usuario.rol === 'ADMINISTRADOR'
  const esEncargado = usuario.rol === 'ENCARGADO'
  const puedeSolicitar = ['ALUMNO', 'DOCENTE'].includes(usuario.rol)

  const [recursos, setRecursos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [filtros, setFiltros] = useState({ q: '', categoriaId: '', estado: '', ubicacion: '', disponibles: false })
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [editando, setEditando] = useState(null) // { recurso, form }
  const [cambioEstado, setCambioEstado] = useState(null) // { recurso, estado, nota }

  const cargar = useCallback(() => {
    const params = {}
    for (const [k, v] of Object.entries(filtros)) if (v) params[k] = v === true ? 'true' : v
    api.get('/recursos', { params }).then((r) => setRecursos(r.data)).catch((e) => setError(mensajeError(e)))
  }, [filtros])

  useEffect(() => {
    // Los filtros se aplican al instante, sin recargar la página
    const t = setTimeout(cargar, 250)
    return () => clearTimeout(t)
  }, [cargar])

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data)).catch(() => {})
  }, [])

  const filtro = (campo) => (e) =>
    setFiltros({ ...filtros, [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function guardar(e) {
    e.preventDefault()
    setError('')
    try {
      const { recurso, form } = editando
      if (recurso) {
        const datos = esAdmin
          ? { ...form, categoriaId: Number(form.categoriaId) }
          : { ubicacion: form.ubicacion, notas: form.notas }
        await api.put(`/recursos/${recurso.id}`, datos)
        setExito(`Recurso ${form.codigo} actualizado`)
      } else {
        await api.post('/recursos', { ...form, categoriaId: Number(form.categoriaId) })
        setExito(`Recurso ${form.codigo} registrado`)
      }
      setEditando(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  async function guardarEstado(e) {
    e.preventDefault()
    setError('')
    try {
      const { recurso, estado, nota } = cambioEstado
      await api.patch(`/recursos/${recurso.id}/estado`, { estado, nota: nota || undefined })
      setExito(`${recurso.codigo} ahora está: ${ESTADO_RECURSO[estado]}`)
      setCambioEstado(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
      setExito('')
    }
  }

  // Estados a los que cada rol puede cambiar manualmente (RB-06, RB-09)
  const estadosPermitidos = (r) =>
    (esAdmin ? ['DISPONIBLE', 'DANADO', 'MANTENIMIENTO', 'BAJA'] : ['DANADO', 'MANTENIMIENTO']).filter((e) => e !== r.estado)

  const acciones = (r) => {
    if (puedeSolicitar) {
      return r.estado === 'DISPONIBLE' ? (
        <Link className="btn btn-sm btn-outline" to={`/solicitar?recurso=${r.id}`}>Solicitar</Link>
      ) : null
    }
    if (!esAdmin && !esEncargado) return null
    const bloqueado = r.estado === 'PRESTADO' || (esEncargado && r.estado === 'BAJA')
    return (
      <>
        <button className="btn btn-sm btn-gray" onClick={() => setEditando({ recurso: r, form: { ...VACIO, ...r, categoriaId: r.categoriaId } })}>
          Editar
        </button>
        {!bloqueado && (
          <button
            className="btn btn-sm btn-outline"
            onClick={() => setCambioEstado({ recurso: r, estado: estadosPermitidos(r)[0], nota: '' })}
          >
            Estado
          </button>
        )}
      </>
    )
  }

  const campo = (nombre) => ({
    value: editando.form[nombre] ?? '',
    onChange: (e) => setEditando({ ...editando, form: { ...editando.form, [nombre]: e.target.value } }),
  })

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Inventario</h1>
          <p className="muted" style={{ marginTop: '.35rem' }}>Equipos de los laboratorios y su estado actual</p>
        </div>
        {esAdmin && (
          <button className="btn" onClick={() => setEditando({ recurso: null, form: VACIO })}>
            <Icon name="plus" /> Nuevo recurso
          </button>
        )}
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert tipo="exito" onClose={() => setExito('')}>{exito}</Alert>

      <div className="card filtros">
        <div className="search">
          <Icon name="search" />
          <input type="search" placeholder="Buscar por nombre, código o serie" value={filtros.q} onChange={filtro('q')} aria-label="Buscar" />
        </div>
        <select value={filtros.categoriaId} onChange={filtro('categoriaId')}>
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <select value={filtros.estado} onChange={filtro('estado')} disabled={filtros.disponibles}>
          <option value="">Todos los estados</option>
          {Object.entries(ESTADO_RECURSO).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <input placeholder="Ubicación" value={filtros.ubicacion} onChange={filtro('ubicacion')} />
        <label className="check">
          <input type="checkbox" checked={filtros.disponibles} onChange={filtro('disponibles')} /> Solo disponibles
        </label>
      </div>

      <div className="card">
        <p className="muted small" style={{ marginBottom: '.75rem' }}>{recursos.length} {recursos.length === 1 ? 'recurso' : 'recursos'}</p>
        <ResourceTable recursos={recursos} acciones={acciones} />
      </div>

      <AnimatePresence>
      {editando && (
        <Modal key="editar" titulo={editando.recurso ? `Editar ${editando.recurso.codigo}` : 'Nuevo recurso'} onClose={() => setEditando(null)}>
          <form onSubmit={guardar}>
            {esEncargado && <p className="muted small">Como Encargado solo puedes modificar ubicación y notas.</p>}
            <div className="grid-2">
              <label>Código de inventario<input required disabled={!esAdmin} {...campo('codigo')} /></label>
              <label>No. de serie<input disabled={!esAdmin} {...campo('numeroSerie')} /></label>
            </div>
            <label>Nombre<input required disabled={!esAdmin} {...campo('nombre')} /></label>
            <label>Descripción<input disabled={!esAdmin} {...campo('descripcion')} /></label>
            <div className="grid-2">
              <label>
                Categoría
                <select required disabled={!esAdmin} {...campo('categoriaId')}>
                  <option value="">— Selecciona —</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </label>
              <label>Ubicación<input required {...campo('ubicacion')} /></label>
            </div>
            <label>Notas<input {...campo('notas')} /></label>
            <button className="btn">Guardar cambios</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>

      <AnimatePresence>
      {cambioEstado && (
        <Modal key="estado" titulo={`Cambiar estado de ${cambioEstado.recurso.codigo}`} onClose={() => setCambioEstado(null)}>
          <form onSubmit={guardarEstado}>
            <p className="muted">Estado actual: <b>{ESTADO_RECURSO[cambioEstado.recurso.estado]}</b></p>
            <label>
              Nuevo estado
              <select value={cambioEstado.estado} onChange={(e) => setCambioEstado({ ...cambioEstado, estado: e.target.value })}>
                {estadosPermitidos(cambioEstado.recurso).map((e) => (
                  <option key={e} value={e}>{ESTADO_RECURSO[e]}</option>
                ))}
              </select>
            </label>
            <label>
              Nota (opcional)
              <input value={cambioEstado.nota} onChange={(e) => setCambioEstado({ ...cambioEstado, nota: e.target.value })} />
            </label>
            {esEncargado && (
              <p className="muted small">Solo el Administrador puede volver a dejarlo Disponible o darlo de baja.</p>
            )}
            <button className="btn">Guardar estado</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>
    </div>
  )
}
