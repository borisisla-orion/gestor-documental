import semilla from './semilla.json' with { type: 'json' }

const CLAVE = 'gestor-documental:datos:v1'
const copiar = (valor) => JSON.parse(JSON.stringify(valor))

function datosIniciales() {
  const marca = '2026-12-01T12:00:00.000Z'
  return {
    tipos: copiar(semilla.tipos),
    documentos: semilla.documentos.map((doc) => ({ ...copiar(doc), creadoEn: marca, actualizadoEn: marca })),
  }
}

// Guarda los datos de ejemplo en el almacenamiento que reciba (localStorage en el navegador).
export function crearAlmacen(almacenamiento) {
  function leer() {
    try {
      const guardado = JSON.parse(almacenamiento.getItem(CLAVE))
      if (Array.isArray(guardado?.documentos) && Array.isArray(guardado?.tipos)) return guardado
    } catch {
      // Si lo guardado está dañado, parto de los datos de ejemplo.
    }
    return datosIniciales()
  }

  function guardar(datos) {
    try {
      almacenamiento.setItem(CLAVE, JSON.stringify(datos))
    } catch {
      // Sin espacio o en modo privado: los cambios duran hasta recargar la página.
    }
  }

  function restaurar() {
    almacenamiento.removeItem(CLAVE)
  }

  return { leer, guardar, restaurar }
}

export function crearAlmacenamientoEnMemoria() {
  const mapa = new Map()
  return {
    getItem: (clave) => (mapa.has(clave) ? mapa.get(clave) : null),
    setItem: (clave, valor) => mapa.set(clave, String(valor)),
    removeItem: (clave) => mapa.delete(clave),
  }
}
