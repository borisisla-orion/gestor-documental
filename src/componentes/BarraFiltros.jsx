import Icono from './Icono.jsx'
import './BarraFiltros.css'

export const ORDENES = [
  { valor: 'fecha_desc', texto: 'Más recientes primero' },
  { valor: 'fecha_asc', texto: 'Más antiguos primero' },
  { valor: 'titulo_asc', texto: 'Título, de la A a la Z' },
]

// Componente controlado: no guarda estado, avisa cada cambio a la página.
export default function BarraFiltros({ texto, tipo, orden, tipos, hayFiltros, alCambiarTexto, alCambiarTipo, alCambiarOrden, alLimpiar }) {
  return (
    <form className="filtros" role="search" aria-label="Buscar y filtrar documentos" onSubmit={(evento) => evento.preventDefault()}>
      <div className="filtros__campo filtros__campo--ancho">
        <label htmlFor="filtro-texto">Buscar</label>
        <div className="filtros__buscador">
          <Icono nombre="buscar" />
          <input
            id="filtro-texto"
            type="search"
            value={texto}
            onChange={(evento) => alCambiarTexto(evento.target.value)}
            placeholder="Título, referencia o descripción"
            maxLength={80}
            autoComplete="off"
          />
        </div>
      </div>
      <div className="filtros__campo">
        <label htmlFor="filtro-tipo">Tipo de documento</label>
        <select id="filtro-tipo" value={tipo} onChange={(evento) => alCambiarTipo(evento.target.value)}>
          <option value="">Todos los tipos</option>
          {tipos.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>{opcion.nombre}</option>
          ))}
        </select>
      </div>
      <div className="filtros__campo">
        <label htmlFor="filtro-orden">Ordenar por</label>
        <select id="filtro-orden" value={orden} onChange={(evento) => alCambiarOrden(evento.target.value)}>
          {ORDENES.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
          ))}
        </select>
      </div>
      <button type="button" className="boton boton--secundario filtros__limpiar" onClick={alLimpiar} disabled={!hayFiltros}>
        Limpiar filtros
      </button>
    </form>
  )
}
