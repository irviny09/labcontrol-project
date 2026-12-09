// T7.01 — Registro de alumnos conectado a POST /api/auth/register
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import api, { mensajeError } from '../services/api'
import Alert from '../components/Alert'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [docentes, setDocentes] = useState([])
  const [form, setForm] = useState({ nombre: '', email: '', matricula: '', password: '', confirmar: '', docenteId: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    api.get('/auth/docentes').then((res) => setDocentes(res.data)).catch(() => {})
  }, [])

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres')
    if (form.password !== form.confirmar) return setError('Las contraseñas no coinciden')
    if (!form.docenteId) return setError('Selecciona al docente que autorizará tus préstamos')
    setEnviando(true)
    try {
      await register({
        nombre: form.nombre,
        email: form.email,
        matricula: form.matricula,
        password: form.password,
        docenteId: Number(form.docenteId),
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="auth-page">
      <motion.form
        className="auth-card"
        onSubmit={enviar}
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
      >
        <h1>Crear cuenta</h1>
        <Alert onClose={() => setError('')}>{error}</Alert>
        <label>
          Nombre completo
          <input required autoComplete="name" value={form.nombre} onChange={cambiar('nombre')} />
        </label>
        <label>
          Correo institucional
          <input type="email" required autoComplete="email" value={form.email} onChange={cambiar('email')} />
        </label>
        <div className="grid-2">
          <label>
            Matrícula
            <input value={form.matricula} onChange={cambiar('matricula')} />
          </label>
          <label>
            Docente que autoriza
            <select required value={form.docenteId} onChange={cambiar('docenteId')}>
              <option value="">Selecciona…</option>
              {docentes.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid-2">
          <label>
            Contraseña
            <input type="password" required autoComplete="new-password" value={form.password} onChange={cambiar('password')} />
          </label>
          <label>
            Confirmar
            <input type="password" required autoComplete="new-password" value={form.confirmar} onChange={cambiar('confirmar')} />
          </label>
        </div>
        <button className="btn btn-block" disabled={enviando}>
          {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
        <p className="auth-foot">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </motion.form>
    </div>
  )
}
