import { useEffect, useRef } from 'react'

const NOMBRE_SITIO = 'Gestor Documental'
let esPrimeraPagina = true

// Título de cada vista. Actualiza la pestaña y lleva el foco al título al cambiar de ruta.
export default function TituloPagina({ children, pestana }) {
  const titulo = useRef(null)

  useEffect(() => {
    document.title = `${pestana ?? children} · ${NOMBRE_SITIO}`
  }, [pestana, children])

  useEffect(() => {
    if (!esPrimeraPagina) titulo.current?.focus()
    esPrimeraPagina = false
  }, [])

  return (
    <h1 className="titulo-pagina" tabIndex={-1} ref={titulo}>
      {children}
    </h1>
  )
}
