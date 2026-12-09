// Cliente HTTP común (T7.08): base URL + token JWT automático
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
})

export const TOKEN_KEY = 'labcontrol_token'

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    // Si el token expiró o es inválido, se cierra la sesión
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY)
      window.dispatchEvent(new Event('labcontrol:logout'))
    }
    return Promise.reject(error)
  },
)

// Extrae un mensaje legible de un error de la API
export function mensajeError(error) {
  const data = error.response?.data
  if (!data) return 'No se pudo conectar con el servidor. ¿Está corriendo el backend?'
  let msg = data.error || 'Ocurrió un error'
  if (data.detalles?.recursos) msg += ': ' + data.detalles.recursos.map((r) => r.codigo).join(', ')
  if (data.detalles?.faltantes) msg += ': ' + data.detalles.faltantes.join(', ')
  return msg
}

export default api
