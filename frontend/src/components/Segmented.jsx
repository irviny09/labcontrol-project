// Control segmentado: el indicador se desliza con un spring sin rebote (interrumpible)
import { useId } from 'react'
import { motion } from 'motion/react'

const SPRING = { type: 'spring', bounce: 0, duration: 0.35 }

export default function Segmented({ opciones, valor, onChange, etiqueta }) {
  const id = useId()
  return (
    <div className="seg" role="tablist" aria-label={etiqueta}>
      {opciones.map(([v, texto, conteo]) => (
        <button key={v} role="tab" aria-selected={valor === v} onClick={() => onChange(v)}>
          {valor === v && <motion.span layoutId={`seg-${id}`} className="seg-thumb" transition={SPRING} />}
          <span>
            {texto}
            {conteo !== undefined && <span className="count">{conteo}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}
