import { describe, expect, it } from 'vitest'
import { limpiarTexto, normalizarDocumento, normalizarTipo } from './sanitizar.js'
import { esFechaValida, formatearFecha, formatearTamano } from './fechas.js'

describe('limpiarTexto', () => {
  it('devuelve texto vacío si no recibe un texto', () => {
    expect(limpiarTexto(undefined)).toBe('')
    expect(limpiarTexto(42)).toBe('')
  })

  it('corta al máximo indicado', () => {
    expect(limpiarTexto('abcdef', 3)).toBe('abc')
  })

  it('conserva los saltos de línea de la descripción', () => {
    expect(limpiarTexto('uno  \n\n  dos')).toBe('uno\ndos')
  })
})

describe('normalizarDocumento', () => {
  it('descarta campos que no son del contrato', () => {
    const doc = normalizarDocumento({ id: '7', titulo: 'Acta', claveInterna: 'x', __proto__: { admin: true } })
    expect(doc.id).toBe(7)
    expect(doc).not.toHaveProperty('claveInterna')
    expect(doc.descripcion).toBe('')
  })

  it('devuelve null si el id no sirve', () => {
    expect(normalizarDocumento({ id: 'abc' })).toBeNull()
    expect(normalizarDocumento(null)).toBeNull()
  })

  it('convierte en texto vacío lo que no es texto', () => {
    expect(normalizarDocumento({ id: 1, titulo: { html: '<img>' } }).titulo).toBe('')
  })
})

describe('normalizarTipo', () => {
  it('usa el id como nombre si falta el nombre', () => {
    expect(normalizarTipo({ id: 'memo' })).toEqual({ id: 'memo', nombre: 'memo', descripcion: '' })
  })
})

describe('fechas', () => {
  it('reconoce fechas reales', () => {
    expect(esFechaValida('2024-02-29')).toBe(true)
    expect(esFechaValida('2026-02-29')).toBe(false)
    expect(esFechaValida('13/12/2026')).toBe(false)
  })

  it('formatea sin cambiar de día por la zona horaria', () => {
    expect(formatearFecha('2026-08-03')).toMatch(/^03.ago.2026$/)
    expect(formatearFecha('')).toBe('Sin fecha')
  })

  it('formatea tamaños de archivo', () => {
    expect(formatearTamano(184320)).toBe('180 KB')
    expect(formatearTamano(2 * 1024 * 1024)).toBe('2,0 MB')
  })
})
