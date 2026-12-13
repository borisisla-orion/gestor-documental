# Experimento: letras perdidas en el buscador

Fecha: 13 de diciembre de 2026. Build de producción, Chrome sin interfaz.
Acción: escribir `citacion` en el buscador. «Rápido» es sin espera entre teclas. «Normal» es con 150 ms entre teclas.

| Variante | Tecleo | Texto que quedó en el buscador | Peticiones |
|---|---|---|---|
| Buscador atado a la URL, con `v7_startTransition` | Rápido | `ctcon` | 5 |
| Buscador atado a la URL, con `v7_startTransition` | Rápido (2.ª vez) | `ciacon` | 6 |
| Buscador atado a la URL, con `v7_startTransition` | Normal | `citacion` | 8 |
| Buscador atado a la URL, sin `v7_startTransition` | Rápido | `citacion` | 8 |
| Buscador atado a la URL, sin `v7_startTransition` | Normal | `citacion` | 8 |
| Estado local y pausa de 350 ms, con `v7_startTransition` | Rápido | `citacion` | 1 |
| Estado local y pausa de 350 ms, con `v7_startTransition` | Normal | `citacion` | 1 |

Salida original:

```
== con v7_startTransition, tecleo rápido
valor=ctcon peticiones="5" filas=80 resumen=Sin resultados
valor=ciacon peticiones="6" filas=96 resumen=Sin resultados
== con v7_startTransition, 150 ms entre teclas
valor=citacion peticiones="8" filas=132 resumen=4 documentos con estos filtros
== sin v7_startTransition, tecleo rápido
valor=citacion peticiones="8" filas=100 resumen=4 documentos con estos filtros
valor=citacion peticiones="8" filas=100 resumen=4 documentos con estos filtros
== sin v7_startTransition, 150 ms entre teclas
valor=citacion peticiones="8" filas=132 resumen=4 documentos con estos filtros
== estado local y pausa de 350 ms, tecleo rápido
valor=citacion peticiones="1" renders_de_filas=92 resumen=4 documentos con estos filtros
== estado local y pausa de 350 ms, 150 ms entre teclas
valor=citacion peticiones="1" renders_de_filas=92 resumen=4 documentos con estos filtros
```
