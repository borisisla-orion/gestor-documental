// Calcula el contraste WCAG 2.1 de los pares de color que usa la interfaz.
// Lee las variables de src/estilos/base.css, así el resultado sigue al código.
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/estilos/base.css', import.meta.url), 'utf8')

function leerTema(selector) {
  const bloque = css.slice(css.indexOf(selector)).split('}')[0]
  return Object.fromEntries([...bloque.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, nombre, valor]) => [nombre, valor]))
}

function luminancia(hex) {
  const canales = [1, 3, 5].map((inicio) => parseInt(hex.slice(inicio, inicio + 2), 16) / 255)
  const [r, g, b] = canales.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a, b) {
  const [clara, oscura] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (clara + 0.05) / (oscura + 0.05)
}

// [uso, color, fondo, mínimo exigido]
const PARES = [
  ['Texto sobre fondo', 'texto', 'fondo', 4.5],
  ['Texto sobre superficie', 'texto', 'superficie', 4.5],
  ['Texto secundario sobre superficie', 'texto-suave', 'superficie', 4.5],
  ['Texto secundario sobre fondo', 'texto-suave', 'fondo', 4.5],
  ['Texto secundario sobre fila resaltada', 'texto-suave', 'superficie-suave', 4.5],
  ['Enlace sobre superficie', 'primario', 'superficie', 4.5],
  ['Enlace sobre fila resaltada', 'primario', 'superficie-suave', 4.5],
  ['Botón primario', 'sobre-primario', 'primario', 4.5],
  ['Botón de peligro', 'sobre-peligro', 'peligro', 4.5],
  ['Texto de error sobre superficie', 'peligro', 'superficie', 4.5],
  ['Texto sobre aviso de error', 'texto', 'fondo-error', 4.5],
  ['Botón Eliminar al pasar el cursor', 'peligro', 'fondo-error', 4.5],
  ['Texto sobre aviso de éxito', 'texto', 'fondo-exito', 4.5],
  ['Borde de controles sobre superficie', 'borde-control', 'superficie', 3],
  ['Indicador de foco sobre fondo', 'foco', 'fondo', 3],
  ['Indicador de foco sobre superficie', 'foco', 'superficie', 3],
  ['Icono de éxito sobre su aviso', 'exito', 'fondo-exito', 3],
]

let fallas = 0
for (const [tema, selector] of [['Modo día', ':root {'], ['Modo noche', ":root[data-tema='oscuro']"]]) {
  const colores = leerTema(selector)
  console.log(`\n${tema}`)
  for (const [uso, color, fondo, minimo] of PARES) {
    const valor = contraste(colores[color], colores[fondo])
    const cumple = valor >= minimo
    if (!cumple) fallas += 1
    console.log(`${cumple ? 'CUMPLE' : 'FALLA '} ${valor.toFixed(2).padStart(5)}:1 (mín. ${minimo}:1)  ${uso}  ${colores[color]} / ${colores[fondo]}`)
  }
}
console.log(`\n${fallas === 0 ? 'Todos los pares cumplen.' : `${fallas} pares no cumplen.`}`)
process.exit(fallas === 0 ? 0 : 1)
