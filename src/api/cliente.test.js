import { afterEach, describe, expect, it, vi } from 'vitest'
import { ErrorApi, pedir } from './cliente.js'
import { listarDocumentos, listarTipos, obtenerDocumento, olvidarTipos } from './documentos.js'

const responderJson = (estado, cuerpo) => new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status: estado })
const simularFetch = (respuesta) => {
  const espia = vi.fn(async () => (respuesta instanceof Error ? Promise.reject(respuesta) : respuesta))
  vi.stubGlobal('fetch', espia)
  return espia
}

afterEach(() => vi.unstubAllGlobals())

describe('pedir', () => {
  it('arma la URL con la base y omite parámetros vacíos', async () => {
    const espia = simularFetch(responderJson(200, { datos: [], total: 0 }))
    await pedir('/documentos', { parametros: { q: 'acta', tipo: '', pagina: 2 } })
    expect(espia.mock.calls[0][0]).toBe('/api/documentos?q=acta&pagina=2')
    expect(espia.mock.calls[0][1].method).toBe('GET')
  })

  it('envía el cuerpo como JSON', async () => {
    const espia = simularFetch(responderJson(201, { id: 1 }))
    await pedir('/documentos', { metodo: 'POST', cuerpo: { titulo: 'Acta' } })
    const opciones = espia.mock.calls[0][1]
    expect(opciones.headers['Content-Type']).toBe('application/json')
    expect(opciones.body).toBe('{"titulo":"Acta"}')
  })

  it('devuelve null en una respuesta 204', async () => {
    simularFetch(responderJson(204, null))
    expect(await pedir('/documentos/1', { metodo: 'DELETE' })).toBeNull()
  })

  it('no muestra el mensaje técnico del servidor', async () => {
    simularFetch(responderJson(500, { error: { codigo: 'error_interno', mensaje: 'SQLSTATE[42S02] tabla documentos no existe' } }))
    const error = await pedir('/documentos').catch((e) => e)
    expect(error).toBeInstanceOf(ErrorApi)
    expect(error.estado).toBe(500)
    expect(error.message).toBe('El servidor tuvo un problema. Intenta de nuevo en unos minutos.')
  })

  it('conserva los errores por campo de un 422', async () => {
    simularFetch(responderJson(422, { error: { codigo: 'validacion', campos: { titulo: 'Escribe el título.' } } }))
    const error = await pedir('/documentos', { metodo: 'POST', cuerpo: {} }).catch((e) => e)
    expect(error.campos).toEqual({ titulo: 'Escribe el título.' })
  })

  it('traduce una caída de red', async () => {
    simularFetch(new TypeError('Failed to fetch'))
    const error = await pedir('/documentos').catch((e) => e)
    expect(error.codigo).toBe('sin_conexion')
    expect(error.message).toMatch(/No pude conectar/)
  })

  it('deja pasar la cancelación sin convertirla en error de red', async () => {
    const control = new AbortController()
    vi.stubGlobal('fetch', (url, { signal }) => new Promise((_, rechazar) => {
      signal.addEventListener('abort', () => rechazar(new DOMException('cancelada', 'AbortError')))
    }))
    const promesa = pedir('/documentos', { senal: control.signal }).catch((e) => e)
    control.abort()
    expect((await promesa).name).toBe('AbortError')
  })
})

describe('servicio de documentos', () => {
  it('normaliza la lista y descarta elementos inválidos', async () => {
    simularFetch(responderJson(200, { datos: [{ id: 1, titulo: 'Acta', extra: 'x' }, { id: 'malo' }], total: 2 }))
    const { documentos, total } = await listarDocumentos({})
    expect(documentos).toHaveLength(1)
    expect(documentos[0]).not.toHaveProperty('extra')
    expect(total).toBe(2)
  })

  it('falla con un mensaje claro si el detalle llega mal formado', async () => {
    simularFetch(responderJson(200, { sinId: true }))
    const error = await obtenerDocumento(5).catch((e) => e)
    expect(error.codigo).toBe('respuesta_invalida')
  })

  it('pide los tipos 1 sola vez y reutiliza la respuesta', async () => {
    olvidarTipos()
    const espia = simularFetch(responderJson(200, [{ id: 'memo', nombre: 'Memo' }]))
    const [primera, segunda] = await Promise.all([listarTipos(), listarTipos()])
    await listarTipos()
    expect(espia).toHaveBeenCalledTimes(1)
    expect(segunda).toBe(primera)
  })

  it('vuelve a pedir los tipos si la petición anterior falló', async () => {
    olvidarTipos()
    simularFetch(new TypeError('Failed to fetch'))
    await listarTipos().catch(() => null)
    const espia = simularFetch(responderJson(200, [{ id: 'memo', nombre: 'Memo' }]))
    expect(await listarTipos()).toHaveLength(1)
    expect(espia).toHaveBeenCalledTimes(1)
  })
})
