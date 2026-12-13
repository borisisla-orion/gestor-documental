import { prepararDocumento, validarDocumento } from '../utilidades/validaciones.js'

const responder = (estado, cuerpo) => ({ estado, cuerpo })
const fallar = (estado, codigo, mensaje, campos) => responder(estado, { error: { codigo, mensaje, ...(campos ? { campos } : {}) } })
const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const ORDENES = {
  fecha_desc: (a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id,
  fecha_asc: (a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id,
  titulo_asc: (a, b) => a.titulo.localeCompare(b.titulo, 'es'),
}

function listar(datos, parametros) {
  const texto = sinTildes(parametros.get('q') ?? '').trim()
  const tipo = parametros.get('tipo') ?? ''
  const orden = ORDENES[parametros.get('orden')] ?? ORDENES.fecha_desc
  const porPagina = Math.min(Math.max(Number(parametros.get('porPagina')) || 10, 1), 50)
  const pagina = Math.max(Number(parametros.get('pagina')) || 1, 1)

  const encontrados = datos.documentos
    .filter((doc) => !tipo || doc.tipoId === tipo)
    .filter((doc) => !texto || sinTildes(`${doc.titulo} ${doc.referencia} ${doc.descripcion}`).includes(texto))
    .sort(orden)

  const inicio = (pagina - 1) * porPagina
  return responder(200, { datos: encontrados.slice(inicio, inicio + porPagina), total: encontrados.length, pagina, porPagina })
}

function revisar(datos, cuerpo, idActual) {
  if (!cuerpo || typeof cuerpo !== 'object') return fallar(400, 'cuerpo_invalido', 'El cuerpo debe ser un objeto JSON.')
  const documento = prepararDocumento(cuerpo)
  const campos = validarDocumento(documento, datos.tipos.map((tipo) => tipo.id))
  if (Object.keys(campos).length) return fallar(422, 'validacion', 'Hay campos con errores.', campos)
  const repetido = datos.documentos.some((doc) => doc.referencia === documento.referencia && doc.id !== idActual)
  if (repetido) return fallar(409, 'referencia_duplicada', 'La referencia ya existe.', { referencia: 'Ya existe un documento con esta referencia. Usa otra.' })
  return { documento }
}

// Resuelve una petición contra el almacén. No usa la red ni el reloj del navegador.
export function atender(almacen, { metodo, ruta, parametros, cuerpo }, ahora = () => new Date().toISOString()) {
  const datos = almacen.leer()
  const [recurso, idTexto, sobra] = ruta.split('/').filter(Boolean)

  if (recurso === 'tipos-documento' && !idTexto) {
    return metodo === 'GET' ? responder(200, datos.tipos) : fallar(405, 'metodo_no_permitido', 'Método no permitido.')
  }
  if (recurso !== 'documentos' || sobra) return fallar(404, 'ruta_no_encontrada', 'La ruta no existe.')

  if (!idTexto) {
    if (metodo === 'GET') return listar(datos, parametros)
    if (metodo !== 'POST') return fallar(405, 'metodo_no_permitido', 'Método no permitido.')
    const revision = revisar(datos, cuerpo, null)
    if (!revision.documento) return revision
    const id = datos.documentos.reduce((mayor, doc) => Math.max(mayor, doc.id), 0) + 1
    const nuevo = { id, ...revision.documento, creadoEn: ahora(), actualizadoEn: ahora() }
    almacen.guardar({ ...datos, documentos: [...datos.documentos, nuevo] })
    return responder(201, nuevo)
  }

  const id = Number(idTexto)
  const actual = datos.documentos.find((doc) => doc.id === id)
  if (!actual) return fallar(404, 'documento_no_encontrado', 'El documento no existe.')

  if (metodo === 'GET') return responder(200, actual)
  if (metodo === 'DELETE') {
    almacen.guardar({ ...datos, documentos: datos.documentos.filter((doc) => doc.id !== id) })
    return responder(204, null)
  }
  if (metodo === 'PUT') {
    const revision = revisar(datos, cuerpo, id)
    if (!revision.documento) return revision
    const cambiado = { ...actual, ...revision.documento, actualizadoEn: ahora() }
    almacen.guardar({ ...datos, documentos: datos.documentos.map((doc) => (doc.id === id ? cambiado : doc)) })
    return responder(200, cambiado)
  }
  return fallar(405, 'metodo_no_permitido', 'Método no permitido.')
}
