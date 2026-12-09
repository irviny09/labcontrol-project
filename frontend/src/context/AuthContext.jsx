// Contexto de autenticación (T7.08): guarda el usuario y el token, y persiste la sesión
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { TOKEN_KEY } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUsuario(null)
  }, [])

  // Al recargar la página se recupera el usuario a partir del token guardado
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return
    api
      .get('/auth/me')
      .then((res) => setUsuario(res.data))
      .catch(() => logout())
      .finally(() => setCargando(false))
  }, [logout])

  useEffect(() => {
    window.addEventListener('labcontrol:logout', logout)
    return () => window.removeEventListener('labcontrol:logout', logout)
  }, [logout])

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem(TOKEN_KEY, data.token)
    setUsuario(data.usuario)
    return data.usuario
  }

  async function register(datos) {
    await api.post('/auth/register', datos)
    return login(datos.email, datos.password)
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, logout, register }}>{children}</AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
