import { useEffect, useState } from 'react'

// Entrega el valor solo cuando deja de cambiar durante `ms` milisegundos.
export function useRetardo(valor, ms) {
  const [enPausa, setEnPausa] = useState(valor)

  useEffect(() => {
    const reloj = setTimeout(() => setEnPausa(valor), ms)
    return () => clearTimeout(reloj)
  }, [valor, ms])

  return enPausa
}
