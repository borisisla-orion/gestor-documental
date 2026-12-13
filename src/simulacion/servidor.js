import { crearAlmacen } from './almacen.js'
import { contarPeticion, leerModo, registrarRestaurador } from './control.js'
import { atender } from './rutas.js'

const JSON_UTF8 = { 'Content-Type': 'application/json; charset=utf-8' }

function esperar(ms, senal) {
  return new Promise((resolver, rechazar) => {
    const reloj = setTimeout(resolver, ms)
    senal?.addEventListener('abort', () => {
      clearTimeout(reloj)
      rechazar(new DOMException('Petición cancelada', 'AbortError'))
    })
  })
}

function leerCuerpo(texto) {
  if (!texto) return null
  try {
    return JSON.parse(texto)
  } catch {
    return undefined
  }
}

// Reemplaza fetch solo para las direcciones de la API. El resto sigue saliendo a la red.
export function instalarApiSimulada({ base, latencia = 300, almacenamiento = window.localStorage }) {
  const almacen = crearAlmacen(almacenamiento)
  const fetchOriginal = window.fetch.bind(window)
  const prefijo = new URL(base, window.location.href)

  window.fetch = async (entrada, opciones = {}) => {
    const direccion = new URL(typeof entrada === 'string' ? entrada : entrada.url, window.location.href)
    const esDeLaApi = direccion.origin === prefijo.origin && direccion.pathname.startsWith(`${prefijo.pathname}/`)
    if (!esDeLaApi) return fetchOriginal(entrada, opciones)

    contarPeticion()
    const modo = leerModo()
    await esperar(modo === 'lento' ? 3000 : latencia, opciones.signal)
    if (modo === 'sin-conexion') throw new TypeError('Failed to fetch')
    if (modo === 'error') {
      return new Response(JSON.stringify({ error: { codigo: 'error_interno', mensaje: 'Error interno simulado.' } }), { status: 500, headers: JSON_UTF8 })
    }

    const { estado, cuerpo } = atender(almacen, {
      metodo: (opciones.method ?? 'GET').toUpperCase(),
      ruta: direccion.pathname.slice(prefijo.pathname.length),
      parametros: direccion.searchParams,
      cuerpo: leerCuerpo(opciones.body),
    })
    return new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status: estado, headers: JSON_UTF8 })
  }

  registrarRestaurador(almacen.restaurar)
}
