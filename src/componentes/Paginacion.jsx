export default function Paginacion({ pagina, totalPaginas, alCambiar }) {
  if (totalPaginas <= 1) return null

  return (
    <nav className="paginacion" aria-label="Páginas de resultados">
      <button type="button" className="boton boton--secundario" onClick={() => alCambiar(pagina - 1)} disabled={pagina <= 1}>
        Anterior
      </button>
      <p className="paginacion__estado" aria-current="page">Página {pagina} de {totalPaginas}</p>
      <button type="button" className="boton boton--secundario" onClick={() => alCambiar(pagina + 1)} disabled={pagina >= totalPaginas}>
        Siguiente
      </button>
    </nav>
  )
}
