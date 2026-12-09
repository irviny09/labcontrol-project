import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { useAuth } from '../context/AuthContext'
import { ROL_LABEL, iniciales } from '../utils/format'
import Icon from './Icon'

// Menú según el rol, con nombres específicos para cada sección
const MENU = [
  { to: '/', texto: 'Resumen', icono: 'home', roles: null },
  { to: '/inventario', texto: 'Inventario', icono: 'box', roles: null },
  { to: '/solicitar', texto: 'Solicitar', icono: 'plus', roles: ['ALUMNO', 'DOCENTE'] },
  { to: '/mis-prestamos', texto: 'Mis préstamos', icono: 'list', roles: ['ALUMNO', 'DOCENTE'] },
  { to: '/autorizaciones', texto: 'Autorizaciones', icono: 'checkSeal', roles: ['DOCENTE'] },
  { to: '/entregas', texto: 'Entregas y devoluciones', icono: 'arrows', roles: ['ENCARGADO'] },
  { to: '/prestamos', texto: 'Préstamos', icono: 'list', roles: ['ADMINISTRADOR'] },
  { to: '/admin', texto: 'Administración', icono: 'gear', roles: ['ADMINISTRADOR'] },
]

export function AppIcon() {
  return (
    <span className="app-icon">
      <Icon name="box" strokeWidth="2.2" />
    </span>
  )
}

export default function Layout() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  // La barra solo muestra su borde cuando hay contenido pasando por debajo
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function salir() {
    logout()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="topbar" data-scrolled={scrolled}>
        <div className="brand">
          <AppIcon /> LabControl
        </div>
        <nav className="nav" aria-label="Principal">
          {MENU.filter((m) => !m.roles || m.roles.includes(usuario.rol)).map((m) => (
            <NavLink key={m.to} to={m.to} end={m.to === '/'}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} />
                  )}
                  <Icon name={m.icono} />
                  <span>{m.texto}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="user">
          <div className="user-info">
            <b>{usuario.nombre}</b>
            <small>{ROL_LABEL[usuario.rol]}</small>
          </div>
          <span className="avatar" aria-hidden="true">{iniciales(usuario.nombre)}</span>
          <button className="btn btn-gray btn-sm" onClick={salir}>
            <Icon name="out" /> Salir
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}
