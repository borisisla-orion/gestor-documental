import Icono from './Icono.jsx'
import './MensajeEstado.css'

const ICONOS = { vacio: 'vacio', error: 'alerta' }

// Un solo componente para los 3 estados de una vista: cargando, sin resultados y error.
export default function MensajeEstado({ tipo, titulo, detalle, children }) {
  if (tipo === 'cargando') {
    return (
      <div className="mensaje-estado mensaje-estado--cargando" role="status">
        <span className="mensaje-estado__giro" aria-hidden="true" />
        <p className="mensaje-estado__titulo">{titulo ?? 'Cargando…'}</p>
      </div>
    )
  }

  return (
    <div className={`mensaje-estado mensaje-estado--${tipo}`} role={tipo === 'error' ? 'alert' : undefined}>
      <Icono nombre={ICONOS[tipo]} tamano={36} />
      <p className="mensaje-estado__titulo">{titulo}</p>
      {detalle && <p className="mensaje-estado__detalle">{detalle}</p>}
      {children && <div className="mensaje-estado__acciones">{children}</div>}
    </div>
  )
}
