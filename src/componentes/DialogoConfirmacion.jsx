import { useEffect, useRef } from 'react'
import './DialogoConfirmacion.css'

// Usa <dialog> nativo: atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
export default function DialogoConfirmacion({ abierto, titulo, children, textoConfirmar = 'Confirmar', ocupado = false, alConfirmar, alCancelar }) {
  const dialogo = useRef(null)
  const botonCancelar = useRef(null)

  useEffect(() => {
    const elemento = dialogo.current
    if (abierto && !elemento.open) {
      elemento.showModal()
      botonCancelar.current.focus()
    }
    if (!abierto && elemento.open) elemento.close()
  }, [abierto])

  const cancelar = (evento) => {
    evento.preventDefault()
    if (!ocupado) alCancelar()
  }

  return (
    <dialog
      ref={dialogo}
      className="dialogo"
      aria-labelledby="dialogo-titulo"
      aria-describedby="dialogo-texto"
      onCancel={cancelar}
      onClick={(evento) => evento.target === dialogo.current && cancelar(evento)}
    >
      <div className="dialogo__caja">
        <h2 id="dialogo-titulo" className="dialogo__titulo">{titulo}</h2>
        <div id="dialogo-texto" className="dialogo__texto">{children}</div>
        <div className="dialogo__acciones">
          <button type="button" className="boton boton--secundario" ref={botonCancelar} onClick={cancelar} disabled={ocupado}>
            Cancelar
          </button>
          <button type="button" className="boton boton--peligro" onClick={alConfirmar} disabled={ocupado}>
            {ocupado ? 'Eliminando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  )
}
