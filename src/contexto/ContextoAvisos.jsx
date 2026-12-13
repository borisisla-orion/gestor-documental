import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import Avisos from '../componentes/Avisos.jsx'

const ContextoAvisos = createContext(null)
const DURACION_MS = 7000

export function ProveedorAvisos({ children }) {
  const [avisos, setAvisos] = useState([])
  const siguienteId = useRef(1)

  const cerrar = useCallback((id) => setAvisos((lista) => lista.filter((aviso) => aviso.id !== id)), [])

  const avisar = useCallback((mensaje, tipo = 'exito') => {
    const id = siguienteId.current++
    setAvisos((lista) => [...lista.slice(-2), { id, mensaje, tipo }])
    setTimeout(() => cerrar(id), DURACION_MS)
  }, [cerrar])

  const valor = useMemo(() => ({ avisar }), [avisar])

  return (
    <ContextoAvisos.Provider value={valor}>
      {children}
      <Avisos avisos={avisos} alCerrar={cerrar} />
    </ContextoAvisos.Provider>
  )
}

export function useAvisos() {
  const contexto = useContext(ContextoAvisos)
  if (!contexto) throw new Error('useAvisos necesita un ProveedorAvisos')
  return contexto
}
