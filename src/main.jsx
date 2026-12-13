import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { aplicarTema, temaInicial } from './hooks/useTema.js'
import './estilos/base.css'

const apiSimulada = import.meta.env.VITE_API_SIMULADA !== 'false'

async function iniciar() {
  aplicarTema(temaInicial())
  if (apiSimulada) {
    const { instalarApiSimulada } = await import('./simulacion/servidor.js')
    instalarApiSimulada({
      base: import.meta.env.VITE_API_URL || '/api',
      latencia: Number(import.meta.env.VITE_API_LATENCIA_MS ?? 300),
    })
  }
  createRoot(document.getElementById('raiz')).render(
    <StrictMode>
      <App apiSimulada={apiSimulada} />
    </StrictMode>,
  )
}

iniciar()
