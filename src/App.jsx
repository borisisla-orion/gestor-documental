import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import Encabezado from './componentes/Encabezado.jsx'
import LimiteErrores from './componentes/LimiteErrores.jsx'
import MensajeEstado from './componentes/MensajeEstado.jsx'
import { ProveedorAvisos } from './contexto/ContextoAvisos.jsx'
import PaginaDocumentos from './paginas/PaginaDocumentos.jsx'

// El listado es la entrada habitual y va en el paquete inicial. El resto se descarga al usarlo.
const PaginaDetalle = lazy(() => import('./paginas/PaginaDetalle.jsx'))
const PaginaFormulario = lazy(() => import('./paginas/PaginaFormulario.jsx'))
const PaginaNoEncontrada = lazy(() => import('./paginas/PaginaNoEncontrada.jsx'))
const PanelSimulacion = lazy(() => import('./componentes/PanelSimulacion.jsx'))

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
            <Suspense fallback={<MensajeEstado tipo="cargando" />}>
              <Routes>
                <Route path="/" element={<PaginaDocumentos />} />
                <Route path="/documentos/nuevo" element={<PaginaFormulario />} />
                <Route path="/documentos/:id" element={<PaginaDetalle />} />
                <Route path="/documentos/:id/editar" element={<PaginaFormulario />} />
                <Route path="*" element={<PaginaNoEncontrada />} />
              </Routes>
            </Suspense>
          </LimiteErrores>
        </main>
        <footer className="pie">
          <div className="contenedor">
            <p>Gestor Documental · Escuela Básica G-733 Chorombo Bajo, María Pinto. Proyecto académico con datos ficticios.</p>
            {apiSimulada && <Suspense fallback={null}><PanelSimulacion /></Suspense>}
          </div>
        </footer>
      </ProveedorAvisos>
    </HashRouter>
  )
}
