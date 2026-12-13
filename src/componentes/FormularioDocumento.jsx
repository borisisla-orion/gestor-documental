import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatearTamano, hoyIso, sumarAnios } from '../utilidades/fechas.js'
import { LIMITES, prepararDocumento, validarDocumento } from '../utilidades/validaciones.js'
import Campo from './Campo.jsx'
import Icono from './Icono.jsx'
import './FormularioDocumento.css'

const VACIO = { titulo: '', tipoId: '', fecha: '', referencia: '', descripcion: '', adjunto: null }
const ETIQUETAS = { titulo: 'Título', tipoId: 'Tipo de documento', fecha: 'Fecha', referencia: 'Referencia', descripcion: 'Descripción', adjunto: 'Archivo adjunto' }
const idDeCampo = (campo) => `campo-${campo}`

// Sirve para crear y para editar: si recibe `inicial`, parte con esos valores.
export default function FormularioDocumento({ inicial, tipos, guardando, erroresServidor, textoGuardar, rutaCancelar, alGuardar }) {
  const [valores, setValores] = useState(() => ({ ...VACIO, ...inicial }))
  const [errores, setErrores] = useState({})
  const resumen = useRef(null)
  const archivo = useRef(null)
  const idsDeTipos = tipos.map((tipo) => tipo.id)
  const hoy = hoyIso()

  useEffect(() => {
    if (erroresServidor) {
      setErrores(erroresServidor)
      resumen.current?.focus()
    }
  }, [erroresServidor])

  const cambiar = (campo, valor) => setValores((previos) => ({ ...previos, [campo]: valor }))

  // Si el foco va a un botón, no revalido: quitar el error mueve la página y el clic se pierde.
  const revisarCampo = (campo, evento) => {
    if (evento.relatedTarget?.closest('button, a')) return
    const mensaje = validarDocumento(prepararDocumento(valores), idsDeTipos, hoy)[campo]
    setErrores(({ [campo]: _anterior, ...resto }) => (mensaje ? { ...resto, [campo]: mensaje } : resto))
  }

  const elegirArchivo = (evento) => {
    const elegido = evento.target.files[0]
    const adjunto = elegido ? { nombre: elegido.name, tipo: elegido.type, tamano: elegido.size } : null
    const siguientes = { ...valores, adjunto }
    setValores(siguientes)
    const mensaje = validarDocumento(prepararDocumento(siguientes), idsDeTipos, hoy).adjunto
    setErrores(({ adjunto: _anterior, ...resto }) => (mensaje ? { ...resto, adjunto: mensaje } : resto))
  }

  const quitarArchivo = () => {
    cambiar('adjunto', null)
    setErrores(({ adjunto: _anterior, ...resto }) => resto)
    if (archivo.current) archivo.current.value = ''
    archivo.current?.focus()
  }

  const enviar = (evento) => {
    evento.preventDefault()
    if (guardando) return
    const documento = prepararDocumento(valores)
    const encontrados = validarDocumento(documento, idsDeTipos, hoy)
    setErrores(encontrados)
    if (Object.keys(encontrados).length) {
      requestAnimationFrame(() => resumen.current?.focus())
      return
    }
    alGuardar(documento)
  }

  const camposConError = Object.keys(ETIQUETAS).filter((campo) => errores[campo])

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      {camposConError.length > 0 && (
        <div className="formulario__resumen" role="alert" tabIndex={-1} ref={resumen}>
          <p className="formulario__resumen-titulo">
            <Icono nombre="alerta" /> Revisa {camposConError.length === 1 ? '1 campo' : `${camposConError.length} campos`} antes de guardar
          </p>
          <ul>
            {camposConError.map((campo) => (
              <li key={campo}>
                <button type="button" className="enlace" onClick={() => document.getElementById(idDeCampo(campo))?.focus()}>
                  {ETIQUETAS[campo]}: {errores[campo]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="formulario__nota">Todos los campos son obligatorios, salvo el archivo adjunto.</p>

      <Campo id={idDeCampo('titulo')} etiqueta={ETIQUETAS.titulo} error={errores.titulo} contador={`${valores.titulo.length}/${LIMITES.titulo.maximo}`} ayuda="Entre 5 y 120 caracteres. Ejemplo: Citación a reunión de apoderados de 5.º básico.">
        {(atributos) => (
          <input {...atributos} type="text" value={valores.titulo} maxLength={LIMITES.titulo.maximo} required autoComplete="off"
            onChange={(evento) => cambiar('titulo', evento.target.value)} onBlur={(evento) => revisarCampo('titulo', evento)} />
        )}
      </Campo>

      <div className="formulario__fila">
        <Campo id={idDeCampo('tipoId')} etiqueta={ETIQUETAS.tipoId} error={errores.tipoId}>
          {(atributos) => (
            <select {...atributos} value={valores.tipoId} required
              onChange={(evento) => cambiar('tipoId', evento.target.value)} onBlur={(evento) => revisarCampo('tipoId', evento)}>
              <option value="">Elige un tipo</option>
              {tipos.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
              ))}
            </select>
          )}
        </Campo>

        <Campo id={idDeCampo('fecha')} etiqueta={ETIQUETAS.fecha} error={errores.fecha} ayuda="Fecha que aparece en el documento.">
          {(atributos) => (
            <input {...atributos} type="date" value={valores.fecha} min={LIMITES.fechaMinima} max={sumarAnios(hoy, 1)} required
              onChange={(evento) => cambiar('fecha', evento.target.value)} onBlur={(evento) => revisarCampo('fecha', evento)} />
          )}
        </Campo>

        <Campo id={idDeCampo('referencia')} etiqueta={ETIQUETAS.referencia} error={errores.referencia} ayuda="Mayúsculas, números y guiones. Ejemplo: MEMO-2026-014.">
          {(atributos) => (
            <input {...atributos} type="text" value={valores.referencia} maxLength={LIMITES.referencia.maximo} required autoComplete="off" autoCapitalize="characters" spellCheck={false}
              onChange={(evento) => cambiar('referencia', evento.target.value.toUpperCase())} onBlur={(evento) => revisarCampo('referencia', evento)} />
          )}
        </Campo>
      </div>

      <Campo id={idDeCampo('descripcion')} etiqueta={ETIQUETAS.descripcion} error={errores.descripcion} contador={`${valores.descripcion.length}/${LIMITES.descripcion.maximo}`} ayuda="Entre 10 y 500 caracteres. Resume de qué trata el documento.">
        {(atributos) => (
          <textarea {...atributos} rows={4} value={valores.descripcion} maxLength={LIMITES.descripcion.maximo} required
            onChange={(evento) => cambiar('descripcion', evento.target.value)} onBlur={(evento) => revisarCampo('descripcion', evento)} />
        )}
      </Campo>

      <Campo id={idDeCampo('adjunto')} etiqueta={ETIQUETAS.adjunto} opcional error={errores.adjunto} ayuda="PDF, DOCX, ODT, JPG o PNG de hasta 5 MB. En esta versión guardo solo el nombre y el tamaño.">
        {(atributos) => (
          <input {...atributos} type="file" ref={archivo} accept=".pdf,.docx,.odt,.jpg,.jpeg,.png" onChange={elegirArchivo} />
        )}
      </Campo>
      {valores.adjunto && (
        <p className="formulario__adjunto">
          <Icono nombre="adjunto" tamano={18} />
          <span>{valores.adjunto.nombre} ({formatearTamano(valores.adjunto.tamano)})</span>
          <button type="button" className="enlace" onClick={quitarArchivo}>Quitar archivo</button>
        </p>
      )}

      <div className="formulario__acciones">
        <button type="submit" className="boton boton--primario" aria-disabled={guardando}>
          {guardando ? 'Guardando…' : textoGuardar}
        </button>
        <Link to={rutaCancelar} className="boton boton--secundario">Cancelar</Link>
      </div>
    </form>
  )
}
