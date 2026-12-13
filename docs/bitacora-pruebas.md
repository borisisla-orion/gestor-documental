# Bitácora de pruebas de interfaz

Fecha: 13 de diciembre de 2026. Navegador: Chrome 155 sin interfaz, controlado con `agent-browser`. Equipo: MacBook con macOS 27.2 y Node 24.18.0.
Probé el build de producción (`npm run build` y `npm run preview -- --port 4183`), con la API simulada y la CSP estricta.
El guion está en `scripts/pruebas-interfaz.sh`. La salida sin editar está en `docs/pruebas/salida-pruebas-interfaz.txt`. Las capturas están en `docs/capturas/`.

Resultado: 48 casos ejecutados, 48 cumplen. La consola del navegador terminó sin errores.


## Listado, búsqueda y filtros

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P01 | Carga inicial | resumen=18 documentos; filas=8; paginacion=Página 1 de 3; peticiones="2" | Cumple |
| P02 | Filtro por tipo Oficio | resumen=3 documentos con estos filtros; url=http://localhost:4183/#/?tipo=oficio; tipos_en_filas="Oficio" | Cumple |
| P03 | Búsqueda «kermes» sin tilde | valor=kermes; resumen=1 documento con estos filtros; titulo=Acuerdos del centro de apoderados sobre la kermés | Cumple |
| P04 | Búsqueda sin resultados | resumen=Sin resultados; mensaje=Ningún documento coincide con la búsqueda | Cumple |
| P05 | Limpiar filtros desde el mensaje vacío | resumen=18 documentos; valor_buscador=[] | Cumple |
| P06 | Orden por título A-Z | primera=Acta de coordinación comunal de matrícula 2027; url=http://localhost:4183/#/?orden=titulo_asc | Cumple |
| P07 | Paginación: Siguiente | paginacion=Página 2 de 3; url=http://localhost:4183/#/?pagina=2; filas=8 | Cumple |
| P08 | Última página | paginacion=Página 3 de 3; filas=2; siguiente_deshabilitado=true | Cumple |

## Detalle

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P09 | Detalle desde el listado | h1=Permiso administrativo de 2 días para auxiliar; foco="H1"; pestana=Permiso administrativo de 2 días para auxiliar · Gestor Documental; datos=7 | Cumple |

## Crear, validar, editar y eliminar

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P10 | Enviar formulario vacío | resumen=Revisa 5 campos antes de guardar; errores=5; foco="formulario__resumen"; invalidos=5 | Cumple |
| P11 | Título con etiquetas HTML | error=No uses los símbolos &lt; y &gt;. | Cumple |
| P12 | Título de 4 caracteres | error=Escribe al menos 5 caracteres. Llevas 4. | Cumple |
| P13 | Adjuntar un .exe | error=Adjunta un archivo PDF, DOCX, ODT, JPG o PNG. | Cumple |
| P14 | Adjuntar un PDF de 6 MB | error=El archivo pesa más de 5 MB. Elige uno más liviano. | Cumple |
| P15 | Adjuntar un PDF vacío | error=El archivo está vacío. Elige otro. | Cumple |
| P16 | Adjuntar un PDF válido | adjunto=acta-prueba.pdf (20 KB) Quitar archivo; error_presente=false | Cumple |
| P17 | Referencia repetida (respuesta 409) | valor_referencia=OF-2026-014; error=Ya existe un documento con esta referencia. Usa otra.; titulo_conservado=Compra de materiales de aseo | Cumple |
| P18 | Crear documento válido | aviso=Registré «Compra de materiales de aseo».; url=http://localhost:4183/#/documentos/19; h1=Compra de materiales de aseo; adjunto=acta-prueba.pdf (20 KB) | Cumple |
| P19 | Persistencia tras recargar | resumen=19 documentos; primera=Compra de materiales de aseo | Cumple |
| P20 | Formulario de edición precargado | itulo=Compra de materiales de aseo; tipo=memo; fecha=2026-12-10 | Cumple |
| P21 | Guardar cambios | aviso=Guardé los cambios de «Compra de materiales de aseo de diciembre».; h1=Compra de materiales de aseo de diciembre | Cumple |
| P22 | Abrir confirmación con el teclado | abierto=true; foco="Cancelar"; titulo=¿Eliminar este documento? | Cumple |
| P23 | Cancelar con Escape | abierto=false; foco_vuelve_a="Eliminar: Compra de materiales de aseo de diciembre"; resumen=19 documentos | Cumple |
| P24 | Confirmar eliminación | aviso=Eliminé «Compra de materiales de aseo de diciembre».; resumen=18 documentos; foco="resumen" | Cumple |

## Errores de la API

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P25 | API responde 500 | itulo=No pude cargar los documentos; detalle=El servidor tuvo un problema. Intenta de nuevo en unos minutos.; rol="alert" | Cumple |
| P26 | Reintentar con la API normal | resumen=3 documentos con estos filtros | Cumple |
| P27 | Guardar sin conexión | alerta=No pude conectar con el servidor. Revisa la conexión e intenta de nuevo. Tus datos siguen en el formulario.; titulo_conservado=Documento sin conexión; url=http://localhost:4183/#/documentos/nuevo | Cumple |
| P28 | Red lenta: estado de carga | estado=Cargando documentos…; rol="status" | Cumple |
| P29 | Documento que no existe (404) | h1=Documento no encontrado; mensaje=Este documento no existe o fue eliminado | Cumple |
| P30 | Ruta que no existe | h1=Página no encontrada; pestana=Página no encontrada · Gestor Documental | Cumple |

## Seguridad

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P31 | API entrega HTML malicioso en un título | itulo_como_texto=&lt;img src=x onerror="window.__xss=1"&gt;; imagenes_creadas=0; xss="undefined" | Cumple |
| P32 | Detalle del mismo documento | descripcion=&lt;script&gt;window.__xss=2&lt;/script&gt;&lt;b&gt;negrita&lt;/b&gt;; xss="undefined"; campo_extra_visible=false | Cumple |
| P33 | CSP bloquea un script en línea | ejecutado="undefined" | Cumple |
| P34 | CSP bloquea una conexión a otro origen | resultado="bloqueada" | Cumple |
| P35 | Datos locales dañados | resumen=18 documentos | Cumple |

## Accesibilidad

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P36 | Orden del tabulador (13 pasos) | Saltar al contenido → Gestor DocumentalEscuela Bás → Documentos → Nuevo documento → Modo noche → Nuevo documento → Buscar → Tipo de documento → Ordenar por → Permiso administrativo de 2  → Ver: Permiso administrativo  → Editar: Permiso administrati → Eliminar: Permiso administra | Cumple |
| P37 | Enlace «Saltar al contenido» | foco="contenido" | Cumple |
| P38 | Foco visible | elemento="Buscar"; contorno="3px solid" | Cumple |
| P39 | Estructura semántica | header=1 nav=2 main=1 footer=1 h1=1 lang="es-CL" | Cumple |
| P40 | Controles sin nombre accesible | listado=0 | Cumple |
| P41 | Activar modo noche | ema="oscuro"; presionado="true"; fondo="rgb(16, 21, 27)" | Cumple |
| P42 | El modo noche se conserva al recargar | ema="oscuro" | Cumple |
| P43 | Controles sin nombre accesible (formulario) | formulario=0; obligatorios=5; con_ayuda=5 | Cumple |

## Diseño adaptable

| N.º | Caso | Resultado obtenido | Estado |
|---|---|---|---|
| P44-movil | Ancho 390 px: ancho del documento por pantalla | listado=390 detalle=390 formulario=390; alto_minimo_de_controles_en_listado=40px; presentacion_de_filas=1 columnas en el formulario | Cumple |
| P44-tableta | Ancho 768 px: ancho del documento por pantalla | listado=768 detalle=768 formulario=768; alto_minimo_de_controles_en_listado=40px; presentacion_de_filas=1 columnas en el formulario | Cumple |
| P44-escritorio | Ancho 1280 px: ancho del documento por pantalla | listado=1280 detalle=1280 formulario=1280; alto_minimo_de_controles_en_listado=40px; presentacion_de_filas=3 columnas en el formulario | Cumple |
| P44-reflujo | Ancho 320 px: ancho del documento por pantalla | listado=320 detalle=320 formulario=320; alto_minimo_de_controles_en_listado=40px; presentacion_de_filas=1 columnas en el formulario | Cumple |
| P45 | Móvil: la tabla pasa a tarjetas | display_de_fila="block"; encabezado_de_tabla_visible=false | Cumple |

## Hallazgos de estas pruebas y su corrección

| N.º | Hallazgo | Criterio | Corrección | Verificación |
|---|---|---|---|---|
| H1 | A 1280 px la tabla se desbordaba y el botón Eliminar quedaba cortado. | WCAG 1.4.10 Reflujo | Moví la descripción bajo el título y quité 1 columna. | P44: el ancho del documento es igual al de la ventana en 320, 390, 768 y 1280 px. |
| H2 | Tras corregir un campo, el primer clic en Guardar no hacía nada. | Usabilidad: prevención de errores | No revalido el campo si el foco pasa a un botón o enlace. | P17 y P18: corrijo la referencia y guardo con 1 clic. |
| H3 | Al teclear rápido, el buscador perdía letras (`citacion` quedaba como `ctcon`). | Usabilidad y WCAG 3.3 Entrada de datos | Estado local en el buscador y pausa de 350 ms antes de consultar. | P03 y `docs/mediciones/problema-buscador.md`. |
| H4 | Después de eliminar, el foco quedaba en `body`. | WCAG 2.4.3 Orden del foco | Llevo el foco al resumen de resultados cuando el diálogo ya cerró. | P24: `foco="resumen"`. |

## Lo que no probé

- No probé con lector de pantalla real (VoiceOver o NVDA). Revisé roles, nombres accesibles y regiones vivas con el árbol de accesibilidad de Chrome.
- No probé en Firefox ni en Safari.
- No hice la revisión con una persona externa. El protocolo está listo en `docs/revision-con-usuario.md`.
