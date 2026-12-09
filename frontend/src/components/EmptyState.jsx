import Icon from './Icon'

export default function EmptyState({ icono = 'tray', titulo, children }) {
  return (
    <div className="empty">
      <Icon name={icono} />
      <b>{titulo}</b>
      {children && <p className="small">{children}</p>}
    </div>
  )
}
