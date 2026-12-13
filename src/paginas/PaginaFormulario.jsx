import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { actualizarDocumento, crearDocumento, listarTipos, obtenerDocumento } from '../api/documentos.js'
import FormularioDocumento from '../componentes/FormularioDocumento.jsx'
import Icono from '../componentes/Icono.jsx'
import MensajeEstado from '../componentes/MensajeEstado.jsx'
import TituloPagina from '../componentes/TituloPagina.jsx'
import { useAvisos } from '../contexto/ContextoAvisos.jsx'
import { usePeticion } from '../hooks/usePeticion.js'

// Una sola página para crear y editar. Con :id en la ruta carga el documento y actualiza.
export default function PaginaFormulario() {
  const { id } = useParams()
  const esEdicion = Boolean(id)
  const navegar = useNavigate()
  const { avisar } = useAvisos()
  const [guardando, setGuardando] = useState(false)
  const [erroresServidor, setErroresServidor] = useState(null)
  const [errorGeneral, setErrorGeneral] = useState('')

  const datos = usePeticion(async (senal) => {
    const [tipos, documento] = await Promise.all([listarTipos(senal), esEdicion ? obtenerDocumento(id, senal) : null])
    return { tipos, documento }
  }, [id])

  const guardar = async (documento) => {
    setGuardando(true)
    setErrorGeneral('')
    try {
      const guardado = esEdicion ? await actualizarDocumento(id, documento) : await crearDocumento(documento)
      avisar(esEdicion ? `Guardé los cambios de «${guardado.titulo}».` : `Registré «${guardado.titulo}».`)
      navegar(`/documentos/${guardado.id}`)
    } catch (error) {
      if (error.campos) setErroresServidor({ ...error.campos })
      else setErrorGeneral(error.message)
      setGuardando(false)
    }
  }

  const rutaVolver = esEdicion ? `/documentos/${id}` : '/'
  const titulo = esEdicion ? 'Editar documento' : 'Nuevo documento'

  if (datos.fase === 'cargando') return <MensajeEstado tipo="cargando" titulo="Preparando el formulario…" />

  if (datos.fase === 'error') {
    const noExiste = datos.error.estado === 404
    return (
      <>
        <TituloPagina>{noExiste ? 'Documento no encontrado' : titulo}</TituloPagina>
        <MensajeEstado tipo="error" titulo={noExiste ? 'Este documento no existe o fue eliminado' : 'No pude preparar el formulario'} detalle={noExiste ? 'Vuelve al listado para buscar otro.' : datos.error.message}>
          {!noExiste && <button type="button" className="boton boton--primario" onClick={datos.recargar}>Reintentar</button>}
          <Link to="/" className="boton boton--secundario">Volver al listado</Link>
        </MensajeEstado>
      </>
    )
  }

  return (
    <>
      <Link to={rutaVolver} className="enlace-volver"><Icono nombre="volver" tamano={18} /> {esEdicion ? 'Volver al documento' : 'Volver al listado'}</Link>
      <TituloPagina>{titulo}</TituloPagina>
      {errorGeneral && (
        <p className="alerta-general" role="alert"><Icono nombre="alerta" /> {errorGeneral} Tus datos siguen en el formulario.</p>
      )}
      <FormularioDocumento
        key={id ?? 'nuevo'}
        inicial={datos.datos.documento}
        tipos={datos.datos.tipos}
        guardando={guardando}
        erroresServidor={erroresServidor}
        textoGuardar={esEdicion ? 'Guardar cambios' : 'Registrar documento'}
        rutaCancelar={rutaVolver}
        alGuardar={guardar}
      />
    </>
  )
}
