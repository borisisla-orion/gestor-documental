import Icono from './Icono.jsx'
import './Avisos.css'

// Región viva: el lector de pantalla anuncia cada aviso sin mover el foco.
export default function Avisos({ avisos, alCerrar }) {
  return (
    <div className="avisos" role="status" aria-live="polite" aria-atomic="false">
      {avisos.map((aviso) => (
        <div key={aviso.id} className={`avisos__aviso avisos__aviso--${aviso.tipo}`}>
          <Icono nombre={aviso.tipo === 'error' ? 'alerta' : 'correcto'} />
          <p className="avisos__texto">{aviso.mensaje}</p>
          <button type="button" className="avisos__cerrar" onClick={() => alCerrar(aviso.id)} aria-label="Cerrar aviso">
            <Icono nombre="cerrar" tamano={16} />
          </button>
        </div>
      ))}
    </div>
  )
}
