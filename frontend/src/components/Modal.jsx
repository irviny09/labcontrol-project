// Hoja modal: aparece desde abajo y sale por el mismo camino; se puede arrastrar hacia abajo
// para cerrarla (con proyección de momento y rebote suave en el borde superior).
import { useEffect } from 'react'
import { motion, useDragControls } from 'motion/react'
import Icon from './Icon'

// Proyección de momento (misma fórmula de desaceleración que usa el scroll)
const proyectar = (velocidad, d = 0.998) => ((velocidad / 1000) * d) / (1 - d)

const HOJA = { type: 'spring', bounce: 0, duration: 0.38 }

export default function Modal({ titulo, onClose, children }) {
  const controles = useDragControls()

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onClose])

  return (
    <motion.div
      className="modal-fondo"
      onPointerDown={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onPointerDown={(e) => e.stopPropagation()}
        initial={{ y: 48, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 48, opacity: 0, scale: 0.98 }}
        transition={HOJA}
        drag="y"
        dragListener={false}
        dragControls={controles}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.08, bottom: 0.9 }}
        onDragEnd={(_, info) => {
          if (info.offset.y + proyectar(info.velocity.y) > 160) onClose()
        }}
      >
        <div className="modal-grabber" onPointerDown={(e) => controles.start(e)}>
          <span />
        </div>
        <div className="modal-head">
          <h3>{titulo}</h3>
          <button type="button" className="btn-link" onClick={onClose} aria-label="Cerrar">
            <Icon name="x" />
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}
