export const ROL_LABEL = {
  ALUMNO: 'Alumno',
  DOCENTE: 'Docente',
  ENCARGADO: 'Encargado de laboratorio',
  ADMINISTRADOR: 'Administrador',
}

export const ESTADO_RECURSO = {
  DISPONIBLE: 'Disponible',
  PRESTADO: 'Prestado',
  DANADO: 'Dañado',
  MANTENIMIENTO: 'En mantenimiento',
  BAJA: 'Dado de baja',
}

export const ESTADO_PRESTAMO = {
  PENDIENTE: 'Pendiente de autorización',
  AUTORIZADO: 'Autorizado',
  RECHAZADO: 'Rechazado',
  CANCELADO: 'Cancelado',
  ENTREGADO: 'Entregado',
  DEVUELTO: 'Devuelto',
  VENCIDO: 'Vencido',
}

export function fecha(valor, conHora = false) {
  if (!valor) return '—'
  const opciones = { day: '2-digit', month: 'short', year: 'numeric' }
  if (conHora) Object.assign(opciones, { hour: '2-digit', minute: '2-digit' })
  return new Date(valor).toLocaleString('es-MX', opciones)
}

// Valor mínimo para un <input type="datetime-local"> (ahora + 1 hora)
export function minimoDatetimeLocal() {
  const d = new Date(Date.now() + 60 * 60 * 1000)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function iniciales(nombre = '') {
  return nombre
    .replace(/^(Mtr[oa]\.|Dr[a]?\.|Ing\.)\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('')
}
