import { Link, NavLink } from 'react-router-dom'
import BotonTema from './BotonTema.jsx'
import Icono from './Icono.jsx'
import './Encabezado.css'

const ENLACES = [
  { ruta: '/', texto: 'Documentos', exacta: true },
  { ruta: '/documentos/nuevo', texto: 'Nuevo documento' },
]

export default function Encabezado() {
  return (
    <header className="encabezado">
      <div className="contenedor encabezado__interior">
        <Link to="/" className="encabezado__marca">
          <span className="encabezado__logo"><Icono nombre="documento" tamano={24} /></span>
          <span>
            <span className="encabezado__nombre">Gestor Documental</span>
            <span className="encabezado__escuela">Escuela Básica G-733 Chorombo Bajo</span>
          </span>
        </Link>
        <nav className="encabezado__nav" aria-label="Principal">
          <ul className="encabezado__lista">
            {ENLACES.map((enlace) => (
              <li key={enlace.ruta}>
                <NavLink to={enlace.ruta} end={enlace.exacta} className="encabezado__enlace">
                  {enlace.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <BotonTema />
      </div>
    </header>
  )
}
