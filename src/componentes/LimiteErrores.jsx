import { Component } from 'react'
import MensajeEstado from './MensajeEstado.jsx'

// Si un componente falla al dibujarse, muestro un mensaje simple y no la traza del error.
export default class LimiteErrores extends Component {
  state = { fallo: false }

  static getDerivedStateFromError() {
    return { fallo: true }
  }

  render() {
    if (!this.state.fallo) return this.props.children
    return (
      <MensajeEstado tipo="error" titulo="Algo salió mal al mostrar esta pantalla" detalle="Tus documentos no se perdieron. Recarga la página para continuar.">
        <button type="button" className="boton boton--primario" onClick={() => window.location.reload()}>
          Recargar la página
        </button>
      </MensajeEstado>
    )
  }
}
