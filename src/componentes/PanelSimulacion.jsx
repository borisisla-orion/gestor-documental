import { useSyncExternalStore } from 'react'
import { MODOS, fijarModo, leerModo, leerPeticiones, reiniciarContador, restaurarDatos, suscribir } from '../simulacion/control.js'
import './PanelSimulacion.css'

// Solo aparece con la API simulada. Permite probar red lenta, errores y contar peticiones.
export default function PanelSimulacion() {
  const modo = useSyncExternalStore(suscribir, leerModo)
  const peticiones = useSyncExternalStore(suscribir, leerPeticiones)

  const restaurar = () => {
    restaurarDatos()
    window.location.reload()
  }

  return (
    <details className="simulador">
      <summary>Simulador de API (datos de ejemplo)</summary>
      <div className="simulador__cuerpo">
        <div className="simulador__campo">
          <label htmlFor="simulador-modo">Respuesta de la API</label>
          <select id="simulador-modo" value={modo} onChange={(evento) => fijarModo(evento.target.value)}>
            {Object.entries(MODOS).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </div>
        <p className="simulador__contador">
          Peticiones atendidas: <strong data-prueba="contador-peticiones">{peticiones}</strong>
        </p>
        <button type="button" className="boton boton--chico boton--secundario" onClick={reiniciarContador}>Reiniciar contador</button>
        <button type="button" className="boton boton--chico boton--secundario" onClick={restaurar}>Restaurar datos de ejemplo</button>
      </div>
    </details>
  )
}
