import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { eliminarDocumento, listarDocumentos, listarTipos } from '../api/documentos.js'
import BarraFiltros from '../componentes/BarraFiltros.jsx'
import DialogoConfirmacion from '../componentes/DialogoConfirmacion.jsx'
import Icono from '../componentes/Icono.jsx'
import ListaDocumentos from '../componentes/ListaDocumentos.jsx'
import MensajeEstado from '../componentes/MensajeEstado.jsx'
import Paginacion from '../componentes/Paginacion.jsx'
import TituloPagina from '../componentes/TituloPagina.jsx'
import { useAvisos } from '../contexto/ContextoAvisos.jsx'
import { usePeticion } from '../hooks/usePeticion.js'
import { useRetardo } from '../hooks/useRetardo.js'

const POR_PAGINA = 8
const PAUSA_BUSQUEDA_MS = 350
const SIN_TIPOS = []

function textoResumen(total, hayFiltros) {
  if (total === 0) return 'Sin resultados'
  const cantidad = total === 1 ? '1 documento' : `${total} documentos`
  return hayFiltros ? `${cantidad} con estos filtros` : cantidad
}

export default function PaginaDocumentos() {
  const [parametros, setParametros] = useSearchParams()
  const q = parametros.get('q') ?? ''
  const tipo = parametros.get('tipo') ?? ''
  const orden = parametros.get('orden') ?? 'fecha_desc'
  const pagina = Math.max(Number(parametros.get('pagina')) || 1, 1)
  const hayFiltros = Boolean(q || tipo)

  const [porEliminar, setPorEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const resumen = useRef(null)
  const enfocarResumen = useRef(false)
  const { avisar } = useAvisos()

  const tipos = usePeticion(() => listarTipos(), [])
  const lista = usePeticion((senal) => listarDocumentos({ q, tipo, orden, pagina, porPagina: POR_PAGINA }, senal), [q, tipo, orden, pagina])

  // Los filtros viven en la URL: se conservan al volver atrás y se pueden compartir.
  const cambiarParametro = (clave, valor) => {
    setParametros((actuales) => {
      const siguientes = new URLSearchParams(actuales)
      if (valor) siguientes.set(clave, valor)
      else siguientes.delete(clave)
      if (clave !== 'pagina') siguientes.delete('pagina')
      return siguientes
    }, { replace: clave === 'q' })
  }

  // El buscador escribe en estado local. A la URL (y a la API) llega solo cuando la persona deja de teclear.
  const [texto, setTexto] = useState(q)
  const textoEnPausa = useRetardo(texto, PAUSA_BUSQUEDA_MS).trim()

  useEffect(() => {
    if (textoEnPausa !== q) cambiarParametro('q', textoEnPausa)
  }, [textoEnPausa])

  useEffect(() => {
    setTexto((actual) => (actual.trim() === q ? actual : q))
  }, [q])

  const limpiarFiltros = () => {
    setTexto('')
    setParametros({}, { replace: true })
  }

  const confirmarEliminacion = async () => {
    setEliminando(true)
    try {
      await eliminarDocumento(porEliminar.id)
      avisar(`Eliminé «${porEliminar.titulo}».`)
      const quedaVacia = lista.datos?.documentos.length === 1 && pagina > 1
      if (quedaVacia) cambiarParametro('pagina', String(pagina - 1))
      else lista.recargar()
      enfocarResumen.current = true
    } catch (error) {
      avisar(error.message, 'error')
    } finally {
      setEliminando(false)
      setPorEliminar(null)
    }
  }

  // Al cerrar, el diálogo devuelve el foco al botón Eliminar, que ya no existe.
  // Por eso llevo el foco al resumen después del cierre.
  useEffect(() => {
    if (!porEliminar && enfocarResumen.current) {
      enfocarResumen.current = false
      resumen.current?.focus()
    }
  }, [porEliminar])

  const documentos = lista.datos?.documentos ?? []
  const total = lista.datos?.total ?? 0
  const totalPaginas = Math.ceil(total / POR_PAGINA)

  return (
    <>
      <div className="cabecera-pagina">
        <div>
          <TituloPagina>Documentos</TituloPagina>
          <p className="bajada">Memos, oficios, citaciones, acuerdos, reuniones comunales y permisos del equipo directivo.</p>
        </div>
        <Link to="/documentos/nuevo" className="boton boton--primario">
          <Icono nombre="nuevo" /> Nuevo documento
        </Link>
      </div>

      <BarraFiltros
        texto={texto}
        tipo={tipo}
        orden={orden}
        tipos={tipos.datos ?? SIN_TIPOS}
        hayFiltros={hayFiltros}
        alCambiarTexto={setTexto}
        alCambiarTipo={(valor) => cambiarParametro('tipo', valor)}
        alCambiarOrden={(valor) => cambiarParametro('orden', valor === 'fecha_desc' ? '' : valor)}
        alLimpiar={limpiarFiltros}
      />

      <p className="resumen" role="status" tabIndex={-1} ref={resumen}>
        {lista.fase === 'cargando' && !lista.datos ? 'Buscando documentos…' : lista.fase === 'error' ? '' : textoResumen(total, hayFiltros)}
      </p>

      {lista.fase === 'cargando' && !lista.datos && <MensajeEstado tipo="cargando" titulo="Cargando documentos…" />}

      {lista.fase === 'error' && (
        <MensajeEstado tipo="error" titulo="No pude cargar los documentos" detalle={lista.error.message}>
          <button type="button" className="boton boton--primario" onClick={lista.recargar}>Reintentar</button>
        </MensajeEstado>
      )}

      {lista.datos && total === 0 && (
        hayFiltros ? (
          <MensajeEstado tipo="vacio" titulo="Ningún documento coincide con la búsqueda" detalle="Prueba con otra palabra o quita el filtro de tipo.">
            <button type="button" className="boton boton--secundario" onClick={limpiarFiltros}>Limpiar filtros</button>
          </MensajeEstado>
        ) : (
          <MensajeEstado tipo="vacio" titulo="Aún no hay documentos" detalle="Registra el primero para empezar a ordenar la documentación.">
            <Link to="/documentos/nuevo" className="boton boton--primario">Nuevo documento</Link>
          </MensajeEstado>
        )
      )}

      {documentos.length > 0 && (
        <>
          <ListaDocumentos documentos={documentos} tipos={tipos.datos ?? SIN_TIPOS} actualizando={lista.fase === 'cargando'} alEliminar={setPorEliminar} />
          <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={(numero) => cambiarParametro('pagina', numero > 1 ? String(numero) : '')} />
        </>
      )}

      <DialogoConfirmacion
        abierto={Boolean(porEliminar)}
        titulo="¿Eliminar este documento?"
        textoConfirmar="Sí, eliminar"
        ocupado={eliminando}
        alConfirmar={confirmarEliminacion}
        alCancelar={() => setPorEliminar(null)}
      >
        <p>Vas a eliminar <strong>{porEliminar?.titulo}</strong> ({porEliminar?.referencia}).</p>
        <p>Esta acción no se puede deshacer.</p>
      </DialogoConfirmacion>
    </>
  )
}
