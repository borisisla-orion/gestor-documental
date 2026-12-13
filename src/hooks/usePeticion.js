import { useCallback, useEffect, useState } from 'react'
import { fueCancelada } from '../api/cliente.js'

// Ejecuta una petición y entrega su fase: cargando, listo o error.
// Cancela la petición anterior si cambian las dependencias o se desmonta el componente.
export function usePeticion(pedirDatos, dependencias) {
  const [estado, setEstado] = useState({ fase: 'cargando', datos: null, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const control = new AbortController()
    setEstado((previo) => ({ ...previo, fase: 'cargando', error: null }))
    pedirDatos(control.signal)
      .then((datos) => setEstado({ fase: 'listo', datos, error: null }))
      .catch((error) => {
        if (!fueCancelada(error)) setEstado({ fase: 'error', datos: null, error })
      })
    return () => control.abort()
  }, [...dependencias, intento])

  const recargar = useCallback(() => setIntento((numero) => numero + 1), [])
  return { ...estado, recargar }
}
