import { memo } from 'react'
import { Link } from 'react-router-dom'
import { formatearFecha } from '../utilidades/fechas.js'
import EtiquetaTipo from './EtiquetaTipo.jsx'
import Icono from './Icono.jsx'

function FilaDocumento({ documento, tipos, alEliminar }) {
  const { id, titulo } = documento

  return (
    <tr className="lista__fila">
      <th scope="row" className="lista__titulo">
        <Link to={`/documentos/${id}`}>{titulo}</Link>
        <span className="lista__descripcion">{documento.descripcion}</span>
      </th>
      <td data-etiqueta="Tipo"><EtiquetaTipo tipoId={documento.tipoId} tipos={tipos} /></td>
      <td data-etiqueta="Fecha" className="lista__fecha">
        <time dateTime={documento.fecha}>{formatearFecha(documento.fecha)}</time>
      </td>
      <td data-etiqueta="Referencia" className="lista__referencia">{documento.referencia}</td>
      <td className="lista__acciones">
        <Link to={`/documentos/${id}`} className="boton boton--chico boton--secundario" aria-label={`Ver: ${titulo}`}>
          <Icono nombre="ver" tamano={18} /> Ver
        </Link>
        <Link to={`/documentos/${id}/editar`} className="boton boton--chico boton--secundario" aria-label={`Editar: ${titulo}`}>
          <Icono nombre="editar" tamano={18} /> Editar
        </Link>
        <button type="button" className="boton boton--chico boton--peligro-suave" onClick={() => alEliminar(documento)} aria-label={`Eliminar: ${titulo}`}>
          <Icono nombre="eliminar" tamano={18} /> Eliminar
        </button>
      </td>
    </tr>
  )
}

export default memo(FilaDocumento)
