import { useEffect, useState } from 'react'

const CLAVE = 'gestor-documental:tema'

export function temaInicial() {
  try {
    const guardado = window.localStorage.getItem(CLAVE)
    if (guardado === 'claro' || guardado === 'oscuro') return guardado
  } catch {
    // Sin acceso a localStorage sigo con la preferencia del sistema.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro'
}

export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema
}

export function useTema() {
  const [tema, setTema] = useState(temaInicial)

  useEffect(() => {
    aplicarTema(tema)
    try {
      window.localStorage.setItem(CLAVE, tema)
    } catch {
      // El tema igual queda aplicado durante la visita.
    }
  }, [tema])

  const alternar = () => setTema((actual) => (actual === 'oscuro' ? 'claro' : 'oscuro'))
  return [tema, alternar]
}
