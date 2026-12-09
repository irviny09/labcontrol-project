// T7.02 — Resumen con indicadores según el rol (GET /api/dashboard)
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import Icon from '../components/Icon'
import LoanCard from '../components/LoanCard'
import { ESTADO_PRESTAMO, ESTADO_RECURSO, ROL_LABEL } from '../utils/format'

const TINTES = {
  blue: 'var(--blue)', green: 'var(--green)', orange: 'var(--orange)', red: 'var(--red)',
  indigo: 'var(--indigo)', teal: 'var(--teal)', gray: 'var(--gray)',
}

function Stat({ titulo, valor, to, alerta, icono, tinte = 'blue' }) {
  const contenido = (
    <div className={`stat ${alerta && valor > 0 ? 'stat-alerta' : ''}`}>
      <div className="stat-top">
        <span className="stat-icon" style={{ '--tint': TINTES[alerta && valor > 0 ? 'red' : tinte] }}>
          <Icon name={icono} />
        </span>
        {to && <Icon name="chevron" className="stat-chevron" />}
      </div>
      <div>
        <div className="stat-valor">{valor ?? 0}</div>
        <div className="stat-titulo">{titulo}</div>
      </div>
    </div>
  )
  return to ? <Link to={to}>{contenido}</Link> : contenido
}

function Lista({ titulo, datos, etiquetas }) {
  return (
    <div className="card">
      <h3>{titulo}</h3>
      <ul className="kv">
        {Object.entries(datos || {}).map(([k, v]) => (
          <li key={k}>
            <span>{etiquetas[k] || k}</span>
            <b>{v}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

function saludo() {
  const h = new Date().getHours()
  return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
}

export default function Dashboard() {
  const { usuario } = useAuth()
  const [datos, setDatos] = useState(null)
  const [vencidos, setVencidos] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard').then((r) => setDatos(r.data)).catch((e) => setError(mensajeError(e)))
    api.get('/prestamos', { params: { estado: 'VENCIDO' } }).then((r) => setVencidos(r.data)).catch(() => {})
  }, [])

  if (error) return <Alert>{error}</Alert>
  if (!datos) return null

  const nombre = usuario.nombre.replace(/^(Mtr[oa]\.)\s*/i, '').split(' ')[0]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
      <div className="page-title">
        <h1>{saludo()}, {nombre}</h1>
        <p>{ROL_LABEL[usuario.rol]}</p>
      </div>

      {usuario.rol === 'ALUMNO' && (
        <div className="stats">
          <Stat titulo="Pendientes de autorización" valor={datos.pendientes} to="/mis-prestamos" icono="clock" tinte="orange" />
          <Stat titulo="Autorizados, por recoger" valor={datos.autorizados} to="/mis-prestamos" icono="checkSeal" tinte="indigo" />
          <Stat titulo="En préstamo" valor={datos.enPrestamo} to="/mis-prestamos" icono="arrows" />
          <Stat titulo="Vencidos" valor={datos.vencidos} alerta to="/mis-prestamos" icono="alert" tinte="gray" />
          <Stat titulo="Equipos disponibles" valor={datos.recursosDisponibles} to="/solicitar" icono="box" tinte="green" />
        </div>
      )}
      {usuario.rol === 'DOCENTE' && (
        <div className="stats">
          <Stat titulo="Solicitudes por autorizar" valor={datos.solicitudesPorAutorizar} to="/autorizaciones" icono="checkSeal" tinte="orange" />
          <Stat titulo="Vencidos de mis alumnos" valor={datos.vencidosDeAlumnos} alerta icono="alert" tinte="gray" />
          <Stat titulo="Mis préstamos activos" valor={datos.misPrestamosActivos} to="/mis-prestamos" icono="arrows" />
          <Stat titulo="Alumnos asignados" valor={datos.alumnos} icono="people" tinte="teal" />
          <Stat titulo="Equipos disponibles" valor={datos.recursosDisponibles} to="/inventario" icono="box" tinte="green" />
        </div>
      )}
      {usuario.rol === 'ENCARGADO' && (
        <div className="stats">
          <Stat titulo="Por entregar" valor={datos.porEntregar} to="/entregas" icono="out" tinte="indigo" />
          <Stat titulo="Por recibir" valor={datos.porRecibir} to="/entregas" icono="tray" />
          <Stat titulo="Préstamos vencidos" valor={datos.vencidos} alerta to="/entregas" icono="alert" tinte="gray" />
          <Stat titulo="Dañados o en mantenimiento" valor={datos.recursosBloqueados} to="/inventario" icono="wrench" tinte="orange" />
          <Stat titulo="Equipos disponibles" valor={datos.recursosDisponibles} to="/inventario" icono="box" tinte="green" />
        </div>
      )}
      {usuario.rol === 'ADMINISTRADOR' && (
        <>
          <div className="stats">
            <Stat titulo="Equipos disponibles" valor={datos.recursosDisponibles} to="/inventario" icono="box" tinte="green" />
            <Stat titulo="Préstamos vencidos" valor={datos.vencidos} alerta to="/prestamos" icono="alert" tinte="gray" />
            <Stat titulo="Registros de auditoría" valor={datos.totalAuditoria} to="/admin" icono="doc" tinte="indigo" />
          </div>
          <div className="grid-3">
            <Lista titulo="Usuarios activos" datos={datos.usuariosPorRol} etiquetas={ROL_LABEL} />
            <Lista titulo="Recursos por estado" datos={datos.recursosPorEstado} etiquetas={ESTADO_RECURSO} />
            <Lista titulo="Préstamos por estado" datos={datos.prestamosPorEstado} etiquetas={ESTADO_PRESTAMO} />
          </div>
        </>
      )}

      {vencidos.length > 0 && (
        <section>
          <h2>Préstamos vencidos</h2>
          <div className="loan-list">
            {vencidos.map((p) => (
              <LoanCard key={p.id} prestamo={p} />
            ))}
          </div>
        </section>
      )}
    </motion.div>
  )
}
