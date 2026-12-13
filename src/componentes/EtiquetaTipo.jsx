// Muestra el nombre del tipo. Si la API aún no lo entrega, muestra el identificador.
export default function EtiquetaTipo({ tipoId, tipos }) {
  const tipo = tipos.find((candidato) => candidato.id === tipoId)
  return <span className="etiqueta-tipo">{tipo?.nombre ?? tipoId}</span>
}
