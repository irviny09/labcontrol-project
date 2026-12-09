import { ESTADO_PRESTAMO, ESTADO_RECURSO } from '../utils/format'

export default function Badge({ estado, tipo = 'recurso' }) {
  const texto = (tipo === 'recurso' ? ESTADO_RECURSO : ESTADO_PRESTAMO)[estado] || estado
  return <span className={`badge badge-${estado.toLowerCase()}`}>{texto}</span>
}
