const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g

// Deja un texto listo para enviar: sin caracteres de control ni espacios repetidos.
export function limpiarTexto(valor, maximo = 500) {
  if (typeof valor !== 'string') return ''
  return valor
    .normalize('NFC')
    .replace(CONTROL, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
    .slice(0, maximo)
}

export function limpiarNombreArchivo(nombre) {
  return limpiarTexto(String(nombre ?? ''), 120)
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^\.+/, '')
}

const esTexto = (valor) => (typeof valor === 'string' ? valor : '')

function normalizarAdjunto(crudo) {
  if (!crudo || typeof crudo !== 'object') return null
  const nombre = limpiarNombreArchivo(crudo.nombre)
  if (!nombre) return null
  return { nombre, tipo: esTexto(crudo.tipo), tamano: Number(crudo.tamano) || 0 }
}

// Toma solo los campos del contrato y fuerza su tipo. Lo demás se descarta.
export function normalizarDocumento(crudo) {
  if (!crudo || typeof crudo !== 'object') return null
  const id = Number(crudo.id)
  if (!Number.isInteger(id) || id <= 0) return null
  return {
    id,
    titulo: esTexto(crudo.titulo),
    tipoId: esTexto(crudo.tipoId),
    fecha: esTexto(crudo.fecha),
    referencia: esTexto(crudo.referencia),
    descripcion: esTexto(crudo.descripcion),
    adjunto: normalizarAdjunto(crudo.adjunto),
    creadoEn: esTexto(crudo.creadoEn),
    actualizadoEn: esTexto(crudo.actualizadoEn),
  }
}

export function normalizarTipo(crudo) {
  if (!crudo || typeof crudo !== 'object' || !esTexto(crudo.id)) return null
  return { id: crudo.id, nombre: esTexto(crudo.nombre) || crudo.id, descripcion: esTexto(crudo.descripcion) }
}
