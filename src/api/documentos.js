import { normalizarDocumento, normalizarTipo } from '../utilidades/sanitizar.js'
import { ErrorApi, pedir } from './cliente.js'

function documentoSeguro(crudo) {
  const documento = normalizarDocumento(crudo)
  if (!documento) throw new ErrorApi('El servidor respondió con datos que no pude leer.', { codigo: 'respuesta_invalida' })
  return documento
}

export async function listarDocumentos({ q, tipo, orden, pagina, porPagina } = {}, senal) {
  const respuesta = await pedir('/documentos', { parametros: { q, tipo, orden, pagina, porPagina }, senal })
  const documentos = (Array.isArray(respuesta?.datos) ? respuesta.datos : []).map(normalizarDocumento).filter(Boolean)
  return { documentos, total: Number(respuesta?.total) || documentos.length }
}

export async function obtenerDocumento(id, senal) {
  return documentoSeguro(await pedir(`/documentos/${encodeURIComponent(id)}`, { senal }))
}

export async function crearDocumento(documento) {
  return documentoSeguro(await pedir('/documentos', { metodo: 'POST', cuerpo: documento }))
}

export async function actualizarDocumento(id, documento) {
  return documentoSeguro(await pedir(`/documentos/${encodeURIComponent(id)}`, { metodo: 'PUT', cuerpo: documento }))
}

export function eliminarDocumento(id) {
  return pedir(`/documentos/${encodeURIComponent(id)}`, { metodo: 'DELETE' })
}

export async function listarTipos(senal) {
  const respuesta = await pedir('/tipos-documento', { senal })
  return (Array.isArray(respuesta) ? respuesta : []).map(normalizarTipo).filter(Boolean)
}
