import { formatearFecha, formatearTamano } from '../utilidades/fechas.js'
import EtiquetaTipo from './EtiquetaTipo.jsx'
import Icono from './Icono.jsx'
import './DetalleDocumento.css'

const formatoHora = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' })
const fechaYHora = (iso) => (Number.isNaN(Date.parse(iso)) ? 'Sin registro' : formatoHora.format(new Date(iso)))

export default function DetalleDocumento({ documento, tipos }) {
  return (
    <dl className="detalle">
      <div className="detalle__dato">
        <dt>Tipo de documento</dt>
        <dd><EtiquetaTipo tipoId={documento.tipoId} tipos={tipos} /></dd>
      </div>
      <div className="detalle__dato">
        <dt>Fecha</dt>
        <dd><time dateTime={documento.fecha}>{formatearFecha(documento.fecha)}</time></dd>
      </div>
      <div className="detalle__dato">
        <dt>Referencia</dt>
        <dd className="detalle__referencia">{documento.referencia}</dd>
      </div>
      <div className="detalle__dato detalle__dato--ancho">
        <dt>Descripción</dt>
        <dd className="detalle__descripcion">{documento.descripcion}</dd>
      </div>
      <div className="detalle__dato detalle__dato--ancho">
        <dt>Archivo adjunto</dt>
        <dd>
          {documento.adjunto ? (
            <span className="detalle__adjunto"><Icono nombre="adjunto" tamano={18} /> {documento.adjunto.nombre} ({formatearTamano(documento.adjunto.tamano)})</span>
          ) : 'Sin archivo adjunto'}
        </dd>
      </div>
      <div className="detalle__dato">
        <dt>Creado</dt>
        <dd>{fechaYHora(documento.creadoEn)}</dd>
      </div>
      <div className="detalle__dato">
        <dt>Última modificación</dt>
        <dd>{fechaYHora(documento.actualizadoEn)}</dd>
      </div>
    </dl>
  )
}
