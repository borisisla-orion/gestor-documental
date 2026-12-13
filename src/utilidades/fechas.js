const FORMATO_ISO = /^(\d{4})-(\d{2})-(\d{2})$/

export function esFechaValida(texto) {
  const partes = FORMATO_ISO.exec(texto ?? '')
  if (!partes) return false
  const [anio, mes, dia] = partes.slice(1).map(Number)
  const fecha = new Date(Date.UTC(anio, mes - 1, dia))
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
}

export function hoyIso(ahora = new Date()) {
  const dosDigitos = (n) => String(n).padStart(2, '0')
  return `${ahora.getFullYear()}-${dosDigitos(ahora.getMonth() + 1)}-${dosDigitos(ahora.getDate())}`
}

export function sumarAnios(fechaIso, anios) {
  return `${Number(fechaIso.slice(0, 4)) + anios}${fechaIso.slice(4)}`
}

const formateador = new Intl.DateTimeFormat('es-CL', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

// Las fechas del contrato son YYYY-MM-DD sin hora. Las leo en UTC para que no cambien de día.
export function formatearFecha(fechaIso) {
  if (!esFechaValida(fechaIso)) return 'Sin fecha'
  return formateador.format(new Date(`${fechaIso}T00:00:00Z`))
}

export function formatearTamano(bytes) {
  if (!bytes) return '0 KB'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}
