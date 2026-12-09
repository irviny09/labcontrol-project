// T7.01 — Inicio de sesión conectado a POST /api/auth/login
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import { mensajeError } from '../services/api'
import Alert from '../components/Alert'
import { AppIcon } from '../components/Layout'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await login(form.email, form.password)
      navigate(location.state?.desde || '/', { replace: true })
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
        <div className="brand brand-big">
          <AppIcon />
          LabControl
        </div>
        <p className="muted">Inventario y préstamo de equipos de laboratorio</p>
        <Alert onClose={() => setError('')}>{error}</Alert>
        <label>
          Correo electrónico
          <input type="email" required autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoFocus />
        </label>
        <label>
          Contraseña
          <input type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="btn btn-block" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Iniciar sesión'}
        </button>
        <p className="auth-foot">
          ¿Eres alumno y no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
        </p>
      </motion.form>
    </div>
  )
}
