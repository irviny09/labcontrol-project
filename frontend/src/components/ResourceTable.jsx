// Tabla de recursos del inventario
import Badge from './Badge'
import EmptyState from './EmptyState'

export default function ResourceTable({ recursos, acciones }) {
  if (!recursos.length) {
    return <EmptyState icono="box" titulo="Sin resultados">No hay recursos que coincidan con los filtros.</EmptyState>
  }
  return (
    <div className="tabla-scroll">
      <table className="tabla">
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Ubicación</th>
            <th>No. serie</th>
            <th>Estado</th>
            {acciones && <th></th>}
          </tr>
        </thead>
        <tbody>
          {recursos.map((r) => (
            <tr key={r.id}>
              <td><code>{r.codigo}</code></td>
              <td>
                <span className="cell-title">{r.nombre}</span>
                {r.notas && <div className="muted small">{r.notas}</div>}
              </td>
              <td className="muted">{r.categoria?.nombre}</td>
              <td className="muted">{r.ubicacion}</td>
              <td className="muted">{r.numeroSerie || '—'}</td>
              <td><Badge estado={r.estado} /></td>
              {acciones && <td><div className="acciones">{acciones(r)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
