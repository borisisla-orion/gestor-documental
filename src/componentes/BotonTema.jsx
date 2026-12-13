import { useTema } from '../hooks/useTema.js'
import Icono from './Icono.jsx'

export default function BotonTema() {
  const [tema, alternar] = useTema()
  const esOscuro = tema === 'oscuro'

  return (
    <button type="button" className="boton boton--secundario boton-tema" onClick={alternar} aria-pressed={esOscuro}>
      <Icono nombre={esOscuro ? 'sol' : 'luna'} />
      <span>Modo noche</span>
    </button>
  )
}
