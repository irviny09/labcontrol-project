// T7.07 — Administración: usuarios, categorías y log de auditoría
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import Modal from '../components/Modal'
import Segmented from '../components/Segmented'
import Icon from '../components/Icon'
import { AnimatePresence } from 'motion/react'
import { ROL_LABEL, fecha } from '../utils/format'

const USUARIO_VACIO = { nombre: '', email: '', password: '', rol: 'ALUMNO', matricula: '', docenteId: '' }

function Usuarios({ setError, setExito }) {
  const { usuario: yo } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [filtroRol, setFiltroRol] = useState('')
  const [form, setForm] = useState(null) // { id?, ...campos }

  const cargar = useCallback(() => {
    api.get('/usuarios', { params: { rol: filtroRol || undefined } }).then((r) => setUsuarios(r.data)).catch((e) => setError(mensajeError(e)))
  }, [filtroRol, setError])
  useEffect(cargar, [cargar])

  const [docentes, setDocentes] = useState([])
  useEffect(() => {
    api.get('/usuarios', { params: { rol: 'DOCENTE', activo: 'true' } }).then((r) => setDocentes(r.data)).catch(() => {})
  }, [])

  async function guardar(e) {
    e.preventDefault()
    const { id, ...datos } = form
    if (id && !datos.password) delete datos.password
    datos.docenteId = datos.rol === 'ALUMNO' && datos.docenteId ? Number(datos.docenteId) : null
    try {
      if (id) await api.put(`/usuarios/${id}`, datos)
      else await api.post('/usuarios', datos)
      setExito(`Usuario ${datos.email} guardado`)
      setForm(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  async function alternarActivo(u) {
    try {
      await api.patch(`/usuarios/${u.id}/activo`, { activo: !u.activo })
      setExito(`${u.nombre} ${u.activo ? 'desactivado' : 'activado'}`)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  const campo = (nombre) => ({ value: form[nombre] ?? '', onChange: (e) => setForm({ ...form, [nombre]: e.target.value }) })

  return (
    <div className="card">
      <div className="page-head">
        <select value={filtroRol} onChange={(e) => setFiltroRol(e.target.value)}>
          <option value="">Todos los roles</option>
          {Object.entries(ROL_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button className="btn" onClick={() => setForm(USUARIO_VACIO)}><Icon name="plus" /> Nuevo usuario</button>
      </div>
      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Matrícula</th><th>Docente asignado</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className={u.activo ? '' : 'inactivo'}>
                <td className="cell-title">{u.nombre}</td>
                <td>{u.email}</td>
                <td>{ROL_LABEL[u.rol]}</td>
                <td>{u.matricula || '—'}</td>
                <td>{u.docente?.nombre || '—'}</td>
                <td><span className={`badge ${u.activo ? 'badge-disponible' : 'badge-baja'}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td className="acciones">
                  <button className="btn btn-sm btn-gray" onClick={() => setForm({ ...USUARIO_VACIO, ...u, password: '', docenteId: u.docenteId ?? '' })}>
                    Editar
                  </button>
                  {u.id !== yo.id && (
                    <button className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-outline'}`} onClick={() => alternarActivo(u)}>
                      {u.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
      {form && (
        <Modal key="usuario" titulo={form.id ? `Editar ${form.nombre}` : 'Nuevo usuario'} onClose={() => setForm(null)}>
          <form onSubmit={guardar}>
            <label>Nombre<input required {...campo('nombre')} /></label>
            <label>Email<input type="email" required {...campo('email')} /></label>
            <div className="grid-2">
              <label>
                Rol
                <select {...campo('rol')} disabled={form.id === yo.id}>
                  {Object.entries(ROL_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </label>
              <label>Matrícula<input {...campo('matricula')} /></label>
            </div>
            {form.rol === 'ALUMNO' && (
              <label>
                Docente asignado (autoriza sus préstamos)
                <select {...campo('docenteId')}>
                  <option value="">— Sin asignar —</option>
                  {docentes.map((d) => (
                    <option key={d.id} value={d.id}>{d.nombre}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {form.id ? 'Nueva contraseña (dejar vacío para no cambiarla)' : 'Contraseña'}
              <input type="password" required={!form.id} minLength={6} {...campo('password')} />
            </label>
            <button className="btn">Guardar</button>
          </form>
        </Modal>
      )}
      </AnimatePresence>
    </div>
  )
}

function Categorias({ setError, setExito }) {
  const [categorias, setCategorias] = useState([])
  const [nueva, setNueva] = useState({ nombre: '', descripcion: '' })
  const [editando, setEditando] = useState(null)

  const cargar = useCallback(() => {
    api.get('/categorias').then((r) => setCategorias(r.data)).catch((e) => setError(mensajeError(e)))
  }, [setError])
  useEffect(cargar, [cargar])

  async function crear(e) {
    e.preventDefault()
    try {
      await api.post('/categorias', nueva)
      setExito(`Categoría "${nueva.nombre}" creada`)
      setNueva({ nombre: '', descripcion: '' })
      cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  async function guardar(e) {
    e.preventDefault()
    try {
      await api.put(`/categorias/${editando.id}`, { nombre: editando.nombre, descripcion: editando.descripcion })
      setEditando(null)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  async function eliminar(c) {
    if (!window.confirm(`¿Eliminar la categoría "${c.nombre}"?`)) return
    try {
      await api.delete(`/categorias/${c.id}`)
      setExito(`Categoría "${c.nombre}" eliminada`)
      cargar()
    } catch (err) {
      setError(mensajeError(err))
    }
  }

  return (
    <div className="card">
      <form className="filtros" onSubmit={crear}>
        <input required placeholder="Nueva categoría" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} />
        <input placeholder="Descripción" value={nueva.descripcion} onChange={(e) => setNueva({ ...nueva, descripcion: e.target.value })} />
        <button className="btn"><Icon name="plus" /> Agregar</button>
      </form>
      <div style={{ height: '1rem' }} />
      <table className="tabla">
        <thead><tr><th>Nombre</th><th>Descripción</th><th>Recursos</th><th></th></tr></thead>
        <tbody>
          {categorias.map((c) =>
            editando?.id === c.id ? (
              <tr key={c.id}>
                <td><input value={editando.nombre} onChange={(e) => setEditando({ ...editando, nombre: e.target.value })} /></td>
                <td><input value={editando.descripcion || ''} onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })} /></td>
                <td className="num">{c._count.recursos}</td>
                <td className="acciones">
                  <button className="btn btn-sm btn-gray" onClick={() => setEditando(null)}>Cancelar</button>
                  <button className="btn btn-sm" onClick={guardar}>Guardar</button>
                </td>
              </tr>
            ) : (
              <tr key={c.id}>
                <td>{c.nombre}</td>
                <td>{c.descripcion || '—'}</td>
                <td className="num">{c._count.recursos}</td>
                <td className="acciones">
                  <button className="btn btn-sm btn-gray" onClick={() => setEditando(c)}>Editar</button>
                  <button className="btn btn-sm btn-danger" disabled={c._count.recursos > 0} onClick={() => eliminar(c)}>Eliminar</button>
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  )
}

function Auditoria({ setError }) {
  const [registros, setRegistros] = useState([])
  const [entidad, setEntidad] = useState('')

  useEffect(() => {
    api.get('/auditoria', { params: { entidad: entidad || undefined, limite: 200 } })
      .then((r) => setRegistros(r.data))
      .catch((e) => setError(mensajeError(e)))
  }, [entidad, setError])

  return (
    <div className="card">
      <div className="filtros" style={{ marginBottom: '1rem' }}>
        <select style={{ flex: '0 1 260px' }} value={entidad} onChange={(e) => setEntidad(e.target.value)}>
          <option value="">Todas las entidades</option>
          {['Prestamo', 'Recurso', 'Usuario', 'Categoria'].map((e) => (
            <option key={e} value={e}>{e}</option>
          ))}
        </select>
      </div>
      <div className="tabla-scroll">
        <table className="tabla">
          <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Entidad</th><th>Detalle</th></tr></thead>
          <tbody>
            {registros.map((a) => (
              <tr key={a.id}>
                <td className="nowrap">{fecha(a.fecha, true)}</td>
                <td>
                  {a.usuario ? (
                    <>
                      <span className="cell-title">{a.usuario.nombre}</span>
                      <div className="muted small">{ROL_LABEL[a.usuario.rol]}</div>
                    </>
                  ) : '—'}
                </td>
                <td><code>{a.accion}</code></td>
                <td>{a.entidad} {a.entidadId ? `#${a.entidadId}` : ''}</td>
                <td className="small muted">{a.detalle}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function Admin() {
  const [pestana, setPestana] = useState('usuarios')
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const props = { setError, setExito }

  return (
    <div>
      <div className="page-title">
        <h1>Administración</h1>
        <p>Usuarios, catálogos y registro de actividad</p>
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <Alert tipo="exito" onClose={() => setExito('')}>{exito}</Alert>
      <Segmented
        etiqueta="Sección"
        opciones={[['usuarios', 'Usuarios'], ['categorias', 'Categorías'], ['auditoria', 'Auditoría']]}
        valor={pestana}
        onChange={setPestana}
      />
      {pestana === 'usuarios' && <Usuarios {...props} />}
      {pestana === 'categorias' && <Categorias {...props} />}
      {pestana === 'auditoria' && <Auditoria {...props} />}
    </div>
  )
}
