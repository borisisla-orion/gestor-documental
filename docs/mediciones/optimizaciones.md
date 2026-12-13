# Mediciones de optimización

Fecha: 13 de diciembre de 2026. Equipo: MacBook con macOS, Node 24.18.0, Chrome sin interfaz controlado con `agent-browser`.
Todas las mediciones son sobre el build de producción (`npm run build` y `npm run preview`), con la API simulada y 300 ms de latencia.

## Método

1. **Peticiones.** El simulador cuenta cada petición que atiende. El número se ve en el pie de página, en «Simulador de API». Reinicio el contador, hago la acción y leo el número.
2. **Redibujados de filas.** Agregué de forma temporal la línea `window.__filas = (window.__filas ?? 0) + 1` dentro de `FilaDocumento`. La quité después de medir. No está en el repositorio.
3. **Tamaño del paquete.** Salida de `vite build` y tamaño en bytes de `dist/assets`.
4. **Acción de búsqueda.** Con el listado cargado (8 filas visibles), escribo `citacion` en el buscador, tecla por tecla, con 150 ms entre teclas, y espero 1,8 s.
5. **Recorrido.** Listado, detalle del primer documento, editar, volver al listado. El contador parte en 0 con el listado ya cargado.

## Resultados

| Medición | Antes | Después | Cambio |
|---|---|---|---|
| Peticiones al escribir `citacion` (8 letras) | 8 | 1 | 7 peticiones menos (87,5 %) |
| Redibujados de `FilaDocumento` al escribir `citacion` | 132 | 4 | 128 menos (97 %) |
| JavaScript inicial (`index-*.js`) | 200,88 kB (65,52 kB gzip) | 187,94 kB (62,02 kB gzip) | 12,94 kB menos (6,4 %) |
| CSS inicial (`index-*.css`) | 13,50 kB (3,43 kB gzip) | 10,99 kB (3,02 kB gzip) | 2,51 kB menos (18,6 %) |
| Peticiones del recorrido listado, detalle, editar, listado | 6 | 3 | 3 menos (50 %) |

Detalle intermedio de los redibujados: 132 sin optimizar, 92 con la pausa de búsqueda y 4 al agregar `memo`. Los 4 que quedan corresponden a las 4 filas del resultado.

## Qué optimización explica cada fila

| Fila | Optimización | Archivo |
|---|---|---|
| 1 | Estado local del buscador y pausa de 350 ms antes de consultar | `src/hooks/useRetardo.js`, `src/paginas/PaginaDocumentos.jsx` |
| 2 | `memo` en la tabla y en cada fila | `src/componentes/ListaDocumentos.jsx`, `src/componentes/FilaDocumento.jsx` |
| 3 y 4 | Carga diferida de detalle, formulario, página 404 y simulador | `src/App.jsx` |
| 5 | Caché en memoria de los tipos de documento | `src/api/documentos.js` |

## Regresiones

Después de cada cambio corrí `npm test` y repetí la búsqueda. El buscador conserva las 8 letras y muestra «4 documentos con estos filtros» antes y después.

## Salida original de las mediciones

```
== Sin optimizar, 150 ms entre teclas
valor=citacion peticiones="8" renders_de_filas=132 resumen=4 documentos con estos filtros
== Con pausa de búsqueda, 150 ms entre teclas
valor=citacion peticiones="1" renders_de_filas=92 resumen=4 documentos con estos filtros
== Con pausa de búsqueda y memo, 150 ms entre teclas
valor=citacion peticiones="1" renders_de_filas=4 resumen=4 documentos con estos filtros
== Recorrido sin caché de tipos
recorrido listado-detalle-editar-listado: peticiones="6"
== Recorrido con caché de tipos
recorrido listado-detalle-editar-listado: peticiones="3"
```

```
== vite build antes de la carga diferida
dist/assets/index-C3J7GD7O.css     13.50 kB │ gzip:  3.43 kB
dist/assets/servidor-DSw7cc_m.js    9.29 kB │ gzip:  3.56 kB
dist/assets/index-DpBLqzG1.js     200.88 kB │ gzip: 65.52 kB
== vite build después de la carga diferida
dist/assets/PanelSimulacion-kjwA4-j-.css      0.40 kB │ gzip:  0.24 kB
dist/assets/PaginaDetalle-F9LrKr-P.css        0.61 kB │ gzip:  0.37 kB
dist/assets/PaginaFormulario-BwdO8nRC.css     1.50 kB │ gzip:  0.59 kB
dist/assets/index-Y2lPC4oR.css               10.99 kB │ gzip:  3.02 kB
dist/assets/PaginaNoEncontrada-Cg9UZfGe.js    0.38 kB │ gzip:  0.29 kB
dist/assets/control-fm7sGR9q.js               0.43 kB │ gzip:  0.29 kB
dist/assets/PanelSimulacion-C8R6ByIk.js       1.13 kB │ gzip:  0.54 kB
dist/assets/validaciones-D5ofNgq1.js          2.21 kB │ gzip:  1.11 kB
dist/assets/PaginaDetalle-DurrO0Zj.js         3.46 kB │ gzip:  1.28 kB
dist/assets/PaginaFormulario-qbOjPUzd.js      7.00 kB │ gzip:  2.84 kB
dist/assets/servidor-BH9Djib9.js              9.36 kB │ gzip:  3.60 kB
dist/assets/index-DLXfBglj.js               187.94 kB │ gzip: 62.02 kB
```
