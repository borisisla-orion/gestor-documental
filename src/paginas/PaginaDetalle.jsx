import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { eliminarDocumento, listarTipos, obtenerDocumento } from '../api/documentos.js'
import DetalleDocumento from '../componentes/DetalleDocumento.jsx'
import DialogoConfirmacion from '../componentes/DialogoConfirmacion.jsx'
import Icono from '../componentes/Icono.jsx'
import MensajeEstado from '../componentes/MensajeEstado.jsx'
import TituloPagina from '../componentes/TituloPagina.jsx'
import { useAvisos } from '../contexto/ContextoAvisos.jsx'
import { usePeticion } from '../hooks/usePeticion.js'

const SIN_TIPOS = []

export default function PaginaDetalle() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { avisar } = useAvisos()
  const [confirmando, setConfirmando] = useState(false)
  const [eliminando, setEliminando] = useState(false)

  const tipos = usePeticion((senal) => listarTipos(senal), [])
  const documento = usePeticion((senal) => obtenerDocumento(id, senal), [id])

  const eliminar = async () => {
    setEliminando(true)
    try {
      await eliminarDocumento(id)
      avisar(`Eliminé «${documento.datos.titulo}».`)
      navegar('/')
    } catch (error) {
      avisar(error.message, 'error')
      setEliminando(false)
      setConfirmando(false)
    }
  }

  if (documento.fase === 'cargando') return <MensajeEstado tipo="cargando" titulo="Cargando el documento…" />

  if (documento.fase === 'error') {
    const noExiste = documento.error.estado === 404
    return (
      <>
        <TituloPagina>{noExiste ? 'Documento no encontrado' : 'No pude abrir el documento'}</TituloPagina>
        <MensajeEstado tipo="error" titulo={noExiste ? 'Este documento no existe o fue eliminado' : 'No pude cargar el documento'} detalle={noExiste ? 'Vuelve al listado para buscar otro.' : documento.error.message}>
          {!noExiste && <button type="button" className="boton boton--primario" onClick={documento.recargar}>Reintentar</button>}
          <Link to="/" className="boton boton--secundario">Volver al listado</Link>
        </MensajeEstado>
      </>
    )
  }

  return (
    <article>
      <Link to="/" className="enlace-volver"><Icono nombre="volver" tamano={18} /> Volver al listado</Link>
      <div className="cabecera-pagina">
        <TituloPagina>{documento.datos.titulo}</TituloPagina>
        <div className="cabecera-pagina__acciones">
          <Link to={`/documentos/${id}/editar`} className="boton boton--primario"><Icono nombre="editar" /> Editar</Link>
          <button type="button" className="boton boton--peligro-suave" onClick={() => setConfirmando(true)}><Icono nombre="eliminar" /> Eliminar</button>
        </div>
      </div>

      <DetalleDocumento documento={documento.datos} tipos={tipos.datos ?? SIN_TIPOS} />

      <DialogoConfirmacion abierto={confirmando} titulo="¿Eliminar este documento?" textoConfirmar="Sí, eliminar" ocupado={eliminando} alConfirmar={eliminar} alCancelar={() => setConfirmando(false)}>
        <p>Vas a eliminar <strong>{documento.datos.titulo}</strong> ({documento.datos.referencia}).</p>
        <p>Esta acción no se puede deshacer.</p>
      </DialogoConfirmacion>
    </article>
  )
}
