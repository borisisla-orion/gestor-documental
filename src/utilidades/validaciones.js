import { esFechaValida, hoyIso, sumarAnios } from './fechas.js'
import { limpiarNombreArchivo, limpiarTexto } from './sanitizar.js'

export const LIMITES = {
  titulo: { minimo: 5, maximo: 120 },
  referencia: { minimo: 3, maximo: 30 },
  descripcion: { minimo: 10, maximo: 500 },
  fechaMinima: '2000-01-01',
  adjuntoBytes: 5 * 1024 * 1024,
}

export const ADJUNTOS_PERMITIDOS = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  odt: 'application/vnd.oasis.opendocument.text',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
}

const FORMATO_REFERENCIA = /^[A-Z0-9][A-Z0-9/-]*$/
const SIMBOLOS_HTML = /[<>]/

function validarTexto(valor, { minimo, maximo }, nombre) {
  if (!valor) return `Escribe ${nombre}.`
  if (SIMBOLOS_HTML.test(valor)) return 'No uses los símbolos < y >.'
  if (valor.length < minimo) return `Escribe al menos ${minimo} caracteres. Llevas ${valor.length}.`
  if (valor.length > maximo) return `Usa como máximo ${maximo} caracteres. Llevas ${valor.length}.`
  return ''
}

function validarReferencia(valor) {
  if (!valor) return 'Escribe la referencia. Ejemplo: MEMO-2026-014.'
  const { minimo, maximo } = LIMITES.referencia
  if (valor.length < minimo || valor.length > maximo) return `Usa entre ${minimo} y ${maximo} caracteres. Ejemplo: MEMO-2026-014.`
  if (!FORMATO_REFERENCIA.test(valor)) return 'Usa solo mayúsculas, números y guiones. Ejemplo: MEMO-2026-014.'
  return ''
}

function validarFecha(valor, hoy) {
  if (!valor) return 'Elige la fecha del documento.'
  if (!esFechaValida(valor)) return 'La fecha no existe. Usa el formato día, mes y año.'
  const maxima = sumarAnios(hoy, 1)
  if (valor < LIMITES.fechaMinima || valor > maxima) return `Elige una fecha entre el año 2000 y ${maxima.slice(0, 4)}.`
  return ''
}

export function validarAdjunto(adjunto) {
  if (!adjunto) return ''
  const extension = String(adjunto.nombre ?? '').split('.').pop().toLowerCase()
  const tipoEsperado = ADJUNTOS_PERMITIDOS[extension]
  if (!tipoEsperado || (adjunto.tipo && adjunto.tipo !== tipoEsperado)) return 'Adjunta un archivo PDF, DOCX, ODT, JPG o PNG.'
  if (!adjunto.tamano) return 'El archivo está vacío. Elige otro.'
  if (adjunto.tamano > LIMITES.adjuntoBytes) return 'El archivo pesa más de 5 MB. Elige uno más liviano.'
  return ''
}

// Devuelve el documento listo para enviar: textos limpios y referencia en mayúsculas.
export function prepararDocumento(valores) {
  const adjunto = valores.adjunto
    ? { nombre: limpiarNombreArchivo(valores.adjunto.nombre), tipo: String(valores.adjunto.tipo ?? ''), tamano: Number(valores.adjunto.tamano) || 0 }
    : null
  return {
    titulo: limpiarTexto(valores.titulo, 200),
    tipoId: limpiarTexto(valores.tipoId, 60),
    fecha: limpiarTexto(valores.fecha, 10),
    referencia: limpiarTexto(valores.referencia, 60).toUpperCase().replace(/\s+/g, '-'),
    descripcion: limpiarTexto(valores.descripcion, 1000),
    adjunto,
  }
}

// Recibe el documento ya preparado. Devuelve un objeto campo → mensaje, vacío si todo está bien.
export function validarDocumento(documento, idsDeTipos, hoy = hoyIso()) {
  const errores = {
    titulo: validarTexto(documento.titulo, LIMITES.titulo, 'el título del documento'),
    tipoId: idsDeTipos.includes(documento.tipoId) ? '' : 'Elige un tipo de documento de la lista.',
    fecha: validarFecha(documento.fecha, hoy),
    referencia: validarReferencia(documento.referencia),
    descripcion: validarTexto(documento.descripcion, LIMITES.descripcion, 'una descripción breve'),
    adjunto: validarAdjunto(documento.adjunto),
  }
  return Object.fromEntries(Object.entries(errores).filter(([, mensaje]) => mensaje))
}
