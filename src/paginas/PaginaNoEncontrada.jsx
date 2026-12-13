import { Link } from 'react-router-dom'
import MensajeEstado from '../componentes/MensajeEstado.jsx'
import TituloPagina from '../componentes/TituloPagina.jsx'

export default function PaginaNoEncontrada() {
  return (
    <>
      <TituloPagina>Página no encontrada</TituloPagina>
      <MensajeEstado tipo="vacio" titulo="Esta dirección no existe" detalle="Puede que el enlace esté mal escrito.">
        <Link to="/" className="boton boton--primario">Ir al listado de documentos</Link>
      </MensajeEstado>
    </>
  )
}
