// Tarjeta reutilizable para mostrar un préstamo
import { Children } from 'react'
import { motion } from 'motion/react'
import Badge from './Badge'
import { fecha, iniciales } from '../utils/format'

export default function LoanCard({ prestamo, children, mostrarSolicitante = true }) {
  const s = prestamo.solicitante
  return (
    <motion.div
      layout
      className={`loan-card ${prestamo.vencido ? 'loan-vencido' : ''}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
    >
      <div className="loan-head">
        <strong>Préstamo #{prestamo.id}</strong>
        <Badge estado={prestamo.estadoMostrado} tipo="prestamo" />
      </div>

      {mostrarSolicitante && (
        <div className="loan-who">
          <span className="avatar">{iniciales(s.nombre)}</span>
          <div>
            <span>{s.nombre}</span>
            <small>
              {s.rol.charAt(0) + s.rol.slice(1).toLowerCase()}
              {s.matricula ? ` · ${s.matricula}` : ''}
            </small>
          </div>
        </div>
      )}

      <ul className="loan-recursos">
        {prestamo.recursos.map((r) => (
          <li key={r.id}>
            <code>{r.codigo}</code>
            <span>{r.nombre}</span>
            <span className="muted">{r.ubicacion}</span>
          </li>
        ))}
      </ul>

      <dl className="loan-meta">
        <dt>Solicitado</dt>
        <dd>{fecha(prestamo.fechaSolicitud, true)}</dd>
        <dt>Devolver antes de</dt>
        <dd><b>{fecha(prestamo.fechaDevolucionEstimada, true)}</b></dd>
        {prestamo.fechaEntrega && (
          <>
            <dt>Entregado</dt>
            <dd>{fecha(prestamo.fechaEntrega, true)}</dd>
          </>
        )}
        {prestamo.fechaDevolucion && (
          <>
            <dt>Devuelto</dt>
            <dd>{fecha(prestamo.fechaDevolucion, true)}</dd>
          </>
        )}
      </dl>

      {prestamo.motivo && <p className="loan-note"><b>Motivo:</b> {prestamo.motivo}</p>}
      {prestamo.motivoRechazo && <p className="loan-note"><b>Motivo de rechazo:</b> {prestamo.motivoRechazo}</p>}
      {prestamo.notaCondicion && <p className="loan-note"><b>Condición al devolver:</b> {prestamo.notaCondicion}</p>}

      {Children.toArray(children).length > 0 && <div className="loan-actions">{children}</div>}
    </motion.div>
  )
}
