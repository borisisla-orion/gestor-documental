// Estado del simulador que el panel de la interfaz puede leer y cambiar.
export const MODOS = {
  normal: 'Normal',
  lento: 'Red lenta (3 segundos)',
  error: 'Error del servidor (500)',
  'sin-conexion': 'Sin conexión',
}

let modo = 'normal'
let peticiones = 0
const oyentes = new Set()
const avisar = () => oyentes.forEach((oyente) => oyente())

export const leerModo = () => modo
export const leerPeticiones = () => peticiones

export function fijarModo(nuevo) {
  modo = nuevo in MODOS ? nuevo : 'normal'
  avisar()
}

export function contarPeticion() {
  peticiones += 1
  avisar()
}

export function reiniciarContador() {
  peticiones = 0
  avisar()
}

export function suscribir(oyente) {
  oyentes.add(oyente)
  return () => oyentes.delete(oyente)
}

let restaurador = () => {}
export const registrarRestaurador = (funcion) => { restaurador = funcion }
export const restaurarDatos = () => restaurador()
