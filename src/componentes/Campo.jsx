// Une etiqueta, control, ayuda y error. El control llega como función para recibir los atributos de accesibilidad.
export default function Campo({ id, etiqueta, ayuda, error, opcional = false, contador, children }) {
  const idAyuda = ayuda ? `${id}-ayuda` : null
  const idError = error ? `${id}-error` : null
  const descritoPor = [idAyuda, idError].filter(Boolean).join(' ') || undefined

  return (
    <div className={`campo${error ? ' campo--error' : ''}`}>
      <div className="campo__cabecera">
        <label htmlFor={id}>
          {etiqueta} {opcional && <span className="campo__opcional">(opcional)</span>}
        </label>
        {contador && <span className="campo__contador" aria-hidden="true">{contador}</span>}
      </div>
      {children({ id, 'aria-describedby': descritoPor, 'aria-invalid': error ? true : undefined })}
      {ayuda && <p id={idAyuda} className="campo__ayuda">{ayuda}</p>}
      {error && <p id={idError} className="campo__error">{error}</p>}
    </div>
  )
}
