import { beforeEach, describe, expect, it } from 'vitest'
import { crearAlmacen, crearAlmacenamientoEnMemoria } from './almacen.js'
import { atender } from './rutas.js'

let almacen
const pedir = (metodo, direccion, cuerpo) => {
  const url = new URL(direccion, 'http://prueba')
  return atender(almacen, { metodo, ruta: url.pathname, parametros: url.searchParams, cuerpo }, () => '2026-12-13T10:00:00.000Z')
}
const nuevo = {
  titulo: 'Compra de materiales de aseo',
  tipoId: 'memo',
  fecha: '2026-12-10',
  referencia: 'MEMO-2026-090',
  descripcion: 'Detalle de la compra mensual de materiales.',
  adjunto: null,
}

beforeEach(() => {
  almacen = crearAlmacen(crearAlmacenamientoEnMemoria())
})

describe('GET /tipos-documento', () => {
  it('entrega los 6 tipos del caso', () => {
    const { estado, cuerpo } = pedir('GET', '/tipos-documento')
    expect(estado).toBe(200)
    expect(cuerpo.map((tipo) => tipo.id)).toEqual(['memo', 'oficio', 'citacion-apoderados', 'acuerdo-apoderados', 'reunion-comunal', 'permiso-administrativo'])
  })
})

describe('GET /documentos', () => {
  it('pagina y ordena por fecha descendente', () => {
    const { cuerpo } = pedir('GET', '/documentos?porPagina=8')
    expect(cuerpo.total).toBe(18)
    expect(cuerpo.datos).toHaveLength(8)
    expect(cuerpo.datos[0].fecha).toBe('2026-11-24')
  })

  it('filtra por tipo', () => {
    const { cuerpo } = pedir('GET', '/documentos?tipo=oficio')
    expect(cuerpo.total).toBe(3)
    expect(cuerpo.datos.every((doc) => doc.tipoId === 'oficio')).toBe(true)
  })

  it('busca sin distinguir tildes ni mayúsculas', () => {
    expect(pedir('GET', '/documentos?q=CITACION A').cuerpo.total).toBe(3)
    expect(pedir('GET', '/documentos?q=kermes').cuerpo.total).toBe(1)
  })

  it('devuelve una lista vacía si nada coincide', () => {
    expect(pedir('GET', '/documentos?q=zzzz').cuerpo).toMatchObject({ datos: [], total: 0 })
  })
})

describe('GET /documentos/{id}', () => {
  it('entrega el documento', () => {
    expect(pedir('GET', '/documentos/2').cuerpo.referencia).toBe('OF-2026-014')
  })

  it('responde 404 si no existe', () => {
    const { estado, cuerpo } = pedir('GET', '/documentos/999')
    expect(estado).toBe(404)
    expect(cuerpo.error.codigo).toBe('documento_no_encontrado')
  })
})

describe('POST /documentos', () => {
  it('crea con id nuevo y marcas de tiempo', () => {
    const { estado, cuerpo } = pedir('POST', '/documentos', nuevo)
    expect(estado).toBe(201)
    expect(cuerpo).toMatchObject({ id: 19, referencia: 'MEMO-2026-090', creadoEn: '2026-12-13T10:00:00.000Z' })
    expect(pedir('GET', '/documentos').cuerpo.total).toBe(19)
  })

  it('responde 422 con el detalle por campo', () => {
    const { estado, cuerpo } = pedir('POST', '/documentos', { ...nuevo, titulo: 'x', fecha: '2026-13-40' })
    expect(estado).toBe(422)
    expect(Object.keys(cuerpo.error.campos)).toEqual(['titulo', 'fecha'])
  })

  it('responde 409 si la referencia ya existe', () => {
    const { estado, cuerpo } = pedir('POST', '/documentos', { ...nuevo, referencia: 'OF-2026-014' })
    expect(estado).toBe(409)
    expect(cuerpo.error.campos.referencia).toMatch(/Ya existe/)
  })

  it('responde 400 si el cuerpo no es JSON válido', () => {
    expect(pedir('POST', '/documentos', undefined).estado).toBe(400)
  })
})

describe('PUT /documentos/{id}', () => {
  it('actualiza y conserva la fecha de creación', () => {
    const { estado, cuerpo } = pedir('PUT', '/documentos/1', { ...nuevo, referencia: 'MEMO-2026-021' })
    expect(estado).toBe(200)
    expect(cuerpo.titulo).toBe(nuevo.titulo)
    expect(cuerpo.creadoEn).toBe('2026-12-01T12:00:00.000Z')
    expect(cuerpo.actualizadoEn).toBe('2026-12-13T10:00:00.000Z')
  })

  it('responde 404 si el documento no existe', () => {
    expect(pedir('PUT', '/documentos/999', nuevo).estado).toBe(404)
  })
})

describe('DELETE /documentos/{id}', () => {
  it('elimina y responde 204 sin cuerpo', () => {
    expect(pedir('DELETE', '/documentos/3')).toEqual({ estado: 204, cuerpo: null })
    expect(pedir('GET', '/documentos/3').estado).toBe(404)
  })
})

describe('rutas y almacén', () => {
  it('responde 404 en rutas desconocidas y 405 en métodos no permitidos', () => {
    expect(pedir('GET', '/usuarios').estado).toBe(404)
    expect(pedir('PATCH', '/documentos/1', {}).estado).toBe(405)
    expect(pedir('POST', '/tipos-documento', {}).estado).toBe(405)
  })

  it('vuelve a los datos de ejemplo si lo guardado está dañado', () => {
    const almacenamiento = crearAlmacenamientoEnMemoria()
    almacenamiento.setItem('gestor-documental:datos:v1', '{no es json')
    almacen = crearAlmacen(almacenamiento)
    expect(pedir('GET', '/documentos').cuerpo.total).toBe(18)
  })
})
