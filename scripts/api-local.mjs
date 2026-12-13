// Servidor HTTP mínimo con el mismo contrato de la API. Guarda los datos en memoria.
// Sirve para probar el front contra una API real por red: node scripts/api-local.mjs
import { createServer } from 'node:http'
import { crearAlmacen, crearAlmacenamientoEnMemoria } from '../src/simulacion/almacen.js'
import { atender } from '../src/simulacion/rutas.js'

const PUERTO = Number(process.env.PUERTO ?? 4199)
const ORIGEN_PERMITIDO = process.env.ORIGEN_PERMITIDO ?? 'http://localhost:4184'
const almacen = crearAlmacen(crearAlmacenamientoEnMemoria())

const CABECERAS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': ORIGEN_PERMITIDO,
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
}

createServer(async (peticion, respuesta) => {
  const direccion = new URL(peticion.url, `http://localhost:${PUERTO}`)
  if (peticion.method === 'OPTIONS') return respuesta.writeHead(204, CABECERAS).end()

  let texto = ''
  for await (const trozo of peticion) texto += trozo
  let cuerpo = null
  try {
    cuerpo = texto ? JSON.parse(texto) : null
  } catch {
    cuerpo = undefined
  }

  const ruta = direccion.pathname.replace(/^\/api/, '')
  const { estado, cuerpo: salida } = atender(almacen, { metodo: peticion.method, ruta, parametros: direccion.searchParams, cuerpo })
  console.log(`${peticion.method} ${direccion.pathname}${direccion.search} -> ${estado}`)
  respuesta.writeHead(estado, CABECERAS).end(salida === null ? undefined : JSON.stringify(salida))
}).listen(PUERTO, () => console.log(`API local en http://localhost:${PUERTO}/api (origen permitido: ${ORIGEN_PERMITIDO})`))
