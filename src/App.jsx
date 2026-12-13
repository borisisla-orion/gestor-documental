import { HashRouter, Route, Routes } from 'react-router-dom'
import Encabezado from './componentes/Encabezado.jsx'
import LimiteErrores from './componentes/LimiteErrores.jsx'
import PanelSimulacion from './componentes/PanelSimulacion.jsx'
import { ProveedorAvisos } from './contexto/ContextoAvisos.jsx'
import PaginaDetalle from './paginas/PaginaDetalle.jsx'
import PaginaDocumentos from './paginas/PaginaDocumentos.jsx'
import PaginaFormulario from './paginas/PaginaFormulario.jsx'
import PaginaNoEncontrada from './paginas/PaginaNoEncontrada.jsx'

export default function App({ apiSimulada }) {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ProveedorAvisos>
        <a className="saltar" href="#contenido" onClick={(evento) => { evento.preventDefault(); document.getElementById('contenido').focus() }}>
          Saltar al contenido
        </a>
        <Encabezado />
        <main id="contenido" className="contenedor principal" tabIndex={-1}>
          <LimiteErrores>
            <Routes>
              <Route path="/" element={<PaginaDocumentos />} />
              <Route path="/documentos/nuevo" element={<PaginaFormulario />} />
              <Route path="/documentos/:id" element={<PaginaDetalle />} />
              <Route path="/documentos/:id/editar" element={<PaginaFormulario />} />
              <Route path="*" element={<PaginaNoEncontrada />} />
            </Routes>
          </LimiteErrores>
        </main>
        <footer className="pie">
          <div className="contenedor">
            <p>Gestor Documental · Escuela Básica G-733 Chorombo Bajo, María Pinto. Proyecto académico con datos ficticios.</p>
            {apiSimulada && <PanelSimulacion />}
          </div>
        </footer>
      </ProveedorAvisos>
    </HashRouter>
  )
}
