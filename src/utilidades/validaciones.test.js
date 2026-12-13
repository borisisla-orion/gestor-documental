import { describe, expect, it } from 'vitest'
import { prepararDocumento, validarAdjunto, validarDocumento } from './validaciones.js'

const TIPOS = ['memo', 'oficio']
const HOY = '2026-12-13'
const base = {
  titulo: 'Turnos de patio de diciembre',
  tipoId: 'memo',
  fecha: '2026-12-01',
  referencia: 'MEMO-2026-030',
  descripcion: 'Distribuye los turnos de patio del mes.',
  adjunto: null,
}
const validar = (cambios) => validarDocumento(prepararDocumento({ ...base, ...cambios }), TIPOS, HOY)

describe('validarDocumento', () => {
  it('acepta un documento completo', () => {
    expect(validar({})).toEqual({})
  })

  it('pide todos los campos obligatorios', () => {
    const errores = validar({ titulo: '', tipoId: '', fecha: '', referencia: '', descripcion: '' })
    expect(Object.keys(errores).sort()).toEqual(['descripcion', 'fecha', 'referencia', 'tipoId', 'titulo'])
  })

  it('dice cuántos caracteres faltan en el título', () => {
    expect(validar({ titulo: 'Acta' }).titulo).toBe('Escribe al menos 5 caracteres. Llevas 4.')
  })

  it('rechaza los símbolos de HTML', () => {
    expect(validar({ titulo: '<script>alert(1)</script>' }).titulo).toBe('No uses los símbolos < y >.')
    expect(validar({ descripcion: 'Texto con <b>negrita</b> incluida' }).descripcion).toBe('No uses los símbolos < y >.')
  })

  it('rechaza un tipo que no está en la lista', () => {
    expect(validar({ tipoId: 'factura' }).tipoId).toMatch(/Elige un tipo/)
  })

  it('rechaza fechas que no existen o fuera de rango', () => {
    expect(validar({ fecha: '2026-02-30' }).fecha).toMatch(/no existe/)
    expect(validar({ fecha: '1999-12-31' }).fecha).toMatch(/entre el año 2000 y 2027/)
    expect(validar({ fecha: '2028-01-01' }).fecha).toMatch(/entre el año 2000 y 2027/)
    expect(validar({ fecha: '2027-12-13' }).fecha).toBeUndefined()
  })

  it('valida el formato de la referencia', () => {
    expect(validar({ referencia: 'memo 2026 030' }).referencia).toBeUndefined()
    expect(validar({ referencia: 'M1' }).referencia).toMatch(/entre 3 y 30/)
    expect(validar({ referencia: 'MEMO_2026#1' }).referencia).toMatch(/solo mayúsculas/)
  })
})

describe('prepararDocumento', () => {
  it('limpia espacios, caracteres de control y pasa la referencia a mayúsculas', () => {
    const listo = prepararDocumento({ ...base, titulo: '  Acta\u0000   de   reunión ‮ ', referencia: ' of-2026-001 ' })
    expect(listo.titulo).toBe('Acta de reunión')
    expect(listo.referencia).toBe('OF-2026-001')
  })

  it('limpia el nombre del archivo adjunto', () => {
    const listo = prepararDocumento({ ...base, adjunto: { nombre: '../../acta:final?.pdf', tipo: 'application/pdf', tamano: 10 } })
    expect(listo.adjunto.nombre).toBe('_.._acta_final_.pdf')
  })
})

describe('validarAdjunto', () => {
  it('acepta que no haya archivo', () => {
    expect(validarAdjunto(null)).toBe('')
  })

  it('acepta un PDF de tamaño normal', () => {
    expect(validarAdjunto({ nombre: 'acta.pdf', tipo: 'application/pdf', tamano: 200000 })).toBe('')
  })

  it('rechaza extensiones no permitidas', () => {
    expect(validarAdjunto({ nombre: 'virus.exe', tipo: 'application/x-msdownload', tamano: 100 })).toMatch(/PDF, DOCX/)
  })

  it('rechaza un archivo cuyo tipo no calza con la extensión', () => {
    expect(validarAdjunto({ nombre: 'acta.pdf', tipo: 'text/html', tamano: 100 })).toMatch(/PDF, DOCX/)
  })

  it('rechaza archivos vacíos o de más de 5 MB', () => {
    expect(validarAdjunto({ nombre: 'acta.pdf', tipo: 'application/pdf', tamano: 0 })).toMatch(/vacío/)
    expect(validarAdjunto({ nombre: 'acta.pdf', tipo: 'application/pdf', tamano: 6 * 1024 * 1024 })).toMatch(/5 MB/)
  })
})
