import FilaDocumento from './FilaDocumento.jsx'
import './ListaDocumentos.css'

// Tabla en pantallas anchas y tarjetas en móvil. El cambio lo hace el CSS, no hay 2 versiones.
export default function ListaDocumentos({ documentos, tipos, actualizando, alEliminar }) {
  return (
    <div className="lista" aria-busy={actualizando}>
      <table className="lista__tabla">
        <caption className="solo-lector">Documentos encontrados</caption>
        <thead>
          <tr>
            <th scope="col">Título y descripción</th>
            <th scope="col">Tipo</th>
            <th scope="col">Fecha</th>
            <th scope="col">Referencia</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {documentos.map((documento) => (
            <FilaDocumento key={documento.id} documento={documento} tipos={tipos} alEliminar={alEliminar} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
