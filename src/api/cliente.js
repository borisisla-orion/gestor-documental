const URL_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
const TIEMPO_MAXIMO_MS = 8000

const MENSAJES = {
  red: 'No pude conectar con el servidor. Revisa la conexión e intenta de nuevo.',
  tiempo: 'El servidor tardó demasiado en responder. Intenta de nuevo.',
  400: 'La solicitud no se pudo procesar. Revisa los datos e intenta de nuevo.',
  404: 'No encontré lo que buscas. Puede que ya no exista.',
  409: 'Ya existe un registro con esos datos.',
  422: 'Hay campos con errores. Revísalos e intenta de nuevo.',
  servidor: 'El servidor tuvo un problema. Intenta de nuevo en unos minutos.',
}

export class ErrorApi extends Error {
  constructor(mensaje, { estado = 0, codigo = 'desconocido', campos = null } = {}) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estado = estado
    this.codigo = codigo
    this.campos = campos
  }
}

export const fueCancelada = (error) => error?.name === 'AbortError'

function armarUrl(ruta, parametros) {
  const consulta = new URLSearchParams()
  Object.entries(parametros ?? {}).forEach(([clave, valor]) => {
    if (valor !== '' && valor !== null && valor !== undefined) consulta.set(clave, valor)
  })
  const texto = consulta.toString()
  return `${URL_BASE}${ruta}${texto ? `?${texto}` : ''}`
}

// El mensaje para la persona sale de MENSAJES, nunca del texto técnico del servidor.
// Solo conservo los mensajes por campo, que son texto plano y React los escapa.
async function errorDesdeRespuesta(respuesta) {
  const cuerpo = await respuesta.json().catch(() => null)
  const detalle = cuerpo?.error ?? {}
  const campos = detalle.campos && typeof detalle.campos === 'object' ? detalle.campos : null
  const mensaje = MENSAJES[respuesta.status] ?? MENSAJES.servidor
  return new ErrorApi(mensaje, { estado: respuesta.status, codigo: String(detalle.codigo ?? 'error_http'), campos })
}

// Punto único de salida hacia la API: arma la URL, envía JSON, corta por tiempo y traduce errores.
export async function pedir(ruta, { metodo = 'GET', parametros, cuerpo, senal } = {}) {
  const control = new AbortController()
  let vencida = false
  const reloj = setTimeout(() => {
    vencida = true
    control.abort()
  }, TIEMPO_MAXIMO_MS)
  const cancelar = () => control.abort()
  senal?.addEventListener('abort', cancelar)

  try {
    const respuesta = await fetch(armarUrl(ruta, parametros), {
      method: metodo,
      headers: { Accept: 'application/json', ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: control.signal,
    })
    if (!respuesta.ok) throw await errorDesdeRespuesta(respuesta)
    if (respuesta.status === 204) return null
    return await respuesta.json()
  } catch (error) {
    if (error instanceof ErrorApi) throw error
    if (fueCancelada(error) && !vencida) throw error
    throw new ErrorApi(vencida ? MENSAJES.tiempo : MENSAJES.red, { codigo: vencida ? 'tiempo_agotado' : 'sin_conexion' })
  } finally {
    clearTimeout(reloj)
    senal?.removeEventListener('abort', cancelar)
  }
}
