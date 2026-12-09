// Banner de estado (éxito / error) que entra y sale con un spring
import { AnimatePresence, motion } from 'motion/react'
import Icon from './Icon'

export default function Alert({ tipo = 'error', children, onClose }) {
  return (
    <AnimatePresence initial={false}>
      {children && (
        <motion.div
          key={tipo}
          className={`alert alert-${tipo}`}
          role={tipo === 'error' ? 'alert' : 'status'}
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
        >
          <span className="alert-icon">
            <Icon name={tipo === 'error' ? 'x' : 'check'} strokeWidth="3" />
          </span>
          <span>{children}</span>
          {onClose && (
            <button className="btn-link" onClick={onClose} aria-label="Cerrar">
              <Icon name="x" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
