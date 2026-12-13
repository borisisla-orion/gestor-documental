# Gestor Documental · Escuela Básica G-733 Chorombo Bajo

Evaluación Sumativa Unidad 3 de Desarrollo Frontend (IF200IINF), sección 50, IPSS.
Estudiante: Boris Andrés Isla Poo. Docente: Rodrigo Matus Pezo. Trabajo individual. Equipo: ISLA_POO.

Repositorio: https://github.com/borisisla-orion/gestor-documental
Aplicación publicada: https://borisisla-orion.github.io/gestor-documental/

## Índice

1. [Problema y solución](#1-problema-y-solución)
2. [Tecnologías](#2-tecnologías)
3. [Instalación y ejecución](#3-instalación-y-ejecución)
4. [Variables de configuración](#4-variables-de-configuración)
5. [Estructura del proyecto](#5-estructura-del-proyecto)
6. [Componentes](#6-componentes)
7. [Endpoints consumidos](#7-endpoints-consumidos)
8. [Accesibilidad y usabilidad](#8-accesibilidad-y-usabilidad)
9. [Buenas prácticas aplicadas al proyecto](#9-buenas-prácticas-aplicadas-al-proyecto)
10. [Seguridad](#10-seguridad)
11. [Optimizaciones](#11-optimizaciones)
12. [Problemas técnicos resueltos](#12-problemas-técnicos-resueltos)
13. [Pruebas](#13-pruebas)
14. [Control de versiones](#14-control-de-versiones)
15. [Despliegue](#15-despliegue)
16. [Retrospectiva y mejora continua](#16-retrospectiva-y-mejora-continua)
17. [Supuestos y límites](#17-supuestos-y-límites)
18. [Declaración de uso de inteligencia artificial](#18-declaración-de-uso-de-inteligencia-artificial)
19. [Referencias](#19-referencias)

## 1. Problema y solución

La Escuela Básica G-733 Chorombo Bajo, de María Pinto, lleva a mano la documentación de su equipo directivo. No tiene un sistema previo. Necesita un lugar único para sus memos, oficios, citaciones de apoderados, acuerdos de apoderados, documentos de reuniones comunales y permisos administrativos.

Construí la capa Frontend de un Gestor Documental. El equipo directivo puede listar, buscar, filtrar por tipo, ver el detalle, registrar, editar y eliminar documentos. La escuela tiene pocos recursos y 1 notebook básico en portería. Por eso prioricé una aplicación liviana, sin servicios pagados, que corre en cualquier hosting estático.

El Frontend consume los 6 endpoints que define la pauta. Durante el desarrollo uso una API simulada que respeta el mismo contrato. Para pasar a un backend real cambio 2 variables de entorno y no toco ningún componente. Lo comprobé por red con una API local (sección 7.4).

## 2. Tecnologías

| Tecnología | Versión | Para qué la uso |
|---|---|---|
| React | 18.3 | Framework de la interfaz: componentes, estado y eventos. |
| React Router | 6.30 | Rutas de la aplicación y filtros en la URL. |
| Vite | 5.4 | Servidor de desarrollo y build de producción. |
| Vitest | 2.1 | Pruebas unitarias de la lógica. |
| JavaScript (ES2022) | | Lenguaje. No uso TypeScript. |
| CSS propio | | Estilos con variables y nomenclatura BEM. No uso Bootstrap ni Tailwind. |
| Node.js | 20 o superior (probado con 24.18.0) | Requisito para instalar y compilar. |

Elegí React porque el caso pide componentes reutilizables con estado y el docente lo recomendó en clase. Todas las dependencias se instalan con npm. No cargo nada desde CDN. La tipografía es la del sistema y los iconos son SVG dibujados por mí, así que la aplicación funciona sin internet.

## 3. Instalación y ejecución

Requisitos: Node.js 20 o superior y npm 10 o superior.

```bash
npm ci            # instala las dependencias exactas de package-lock.json
npm run dev       # desarrollo en http://localhost:5173
npm test          # 51 pruebas unitarias
npm run build     # genera la carpeta dist/
npm run preview   # sirve dist/ en http://localhost:4173
```

No hace falta crear el archivo `.env`. Sin él, la aplicación parte con la API simulada y 18 documentos de ejemplo.

Para volver a los datos de ejemplo abro «Simulador de API» en el pie de página y presiono «Restaurar datos de ejemplo».

Otros comandos:

```bash
npm run contraste                 # mide 34 pares de color contra WCAG 2.1
node scripts/api-local.mjs        # API por HTTP en el puerto 4199, con el mismo contrato
scripts/pruebas-interfaz.sh       # 48 casos en Chrome; requiere agent-browser instalado
```

## 4. Variables de configuración

La configuración vive fuera del código, en variables de entorno que Vite lee al compilar. El archivo `.env.example` trae los valores por defecto. El archivo `.env` está en `.gitignore`.

| Variable | Valor por defecto | Qué hace |
|---|---|---|
| `VITE_API_URL` | `/api` | URL base de la API. Puede ser relativa o absoluta. |
| `VITE_API_SIMULADA` | `true` | Con `true`, el navegador responde las peticiones con datos de ejemplo. Con `false`, salen por la red. |
| `VITE_API_LATENCIA_MS` | `300` | Demora artificial de la API simulada. |

Ninguna variable guarda secretos. Todo lo que empieza con `VITE_` queda visible en el navegador, así que ahí nunca va una clave.

Fallas de configuración que anticipé:

| Síntoma | Causa probable | Solución |
|---|---|---|
| «No pude conectar con el servidor» con API real | El backend no permite el origen del front (CORS) o está apagado. | Habilitar CORS para el origen del front y revisar la URL. |
| La consola muestra «Refused to connect» | La CSP no incluye el origen de la API. | Definir `VITE_API_URL` antes de compilar. El build agrega ese origen a `connect-src`. |
| Página en blanco al abrir `dist/index.html` con doble clic | Los módulos de JavaScript no cargan con `file://`. | Usar `npm run preview` o cualquier servidor estático. |
| Cambié `.env` y no pasa nada | Vite lee las variables al iniciar. | Reiniciar `npm run dev` o volver a compilar. |

## 5. Estructura del proyecto

```
gestor-documental/
├── index.html                  Entrada única, con la política CSP
├── vite.config.js              Build, pruebas y ajuste de la CSP según el entorno
├── .env.example                Variables de configuración documentadas
├── .github/workflows/          Despliegue manual en GitHub Pages
├── public/favicon.svg
├── scripts/                    Contraste, API local y pruebas de interfaz
├── docs/                       Bitácora, mediciones, capturas y protocolo de revisión
└── src/
    ├── main.jsx                Arranque: tema, API simulada y montaje de React
    ├── App.jsx                 Rutas, estructura de la página y carga diferida
    ├── api/                    Capa de servicio: cliente HTTP y operaciones de documentos
    ├── simulacion/             API simulada: rutas, almacén en localStorage y datos de ejemplo
    ├── paginas/                1 componente por ruta; coordinan datos y componentes
    ├── componentes/            Componentes de presentación reutilizables, con su CSS
    ├── contexto/               Estado compartido: avisos
    ├── hooks/                  Lógica reutilizable con estado
    ├── utilidades/             Funciones puras: validar, sanitizar y formatear
    └── estilos/base.css        Variables de color, tema, botones y controles
```

## 6. Componentes

### 6.1 Criterios de diseño

Definí la estructura antes de programar, con 4 reglas:

1. **Páginas y componentes separados.** Las páginas (`src/paginas`) conocen la ruta y la API. Los componentes (`src/componentes`) solo reciben datos por props y avisan con funciones. Así puedo reutilizarlos y probarlos sin red.
2. **Los datos bajan y los eventos suben.** Ningún componente de presentación llama a la API ni modifica datos ajenos.
3. **1 componente, 1 responsabilidad.** Si un componente hace 2 cosas, lo divido. `Campo` existe porque etiqueta, ayuda y error se repetían en 6 campos.
4. **Componer antes que duplicar.** Crear y editar comparten `FormularioDocumento`. Carga, vacío y error comparten `MensajeEstado`. Las 2 confirmaciones de eliminación comparten `DialogoConfirmacion`.

### 6.2 Árbol y flujo de información

```
main.jsx
└── App                          rutas (HashRouter) + estructura de la página
    ├── ProveedorAvisos          contexto: avisar(mensaje, tipo)
    │   └── Avisos               región aria-live
    ├── Encabezado
    │   └── BotonTema            usa useTema
    ├── LimiteErrores
    │   ├── PaginaDocumentos     ruta /
    │   │   ├── TituloPagina
    │   │   ├── BarraFiltros
    │   │   ├── MensajeEstado
    │   │   ├── ListaDocumentos
    │   │   │   └── FilaDocumento → EtiquetaTipo, Icono
    │   │   ├── Paginacion
    │   │   └── DialogoConfirmacion
    │   ├── PaginaDetalle        ruta /documentos/:id
    │   │   ├── DetalleDocumento → EtiquetaTipo
    │   │   └── DialogoConfirmacion
    │   ├── PaginaFormulario     rutas /documentos/nuevo y /documentos/:id/editar
    │   │   └── FormularioDocumento → Campo
    │   └── PaginaNoEncontrada
    └── PanelSimulacion          solo con la API simulada
```

Flujo de una búsqueda: la persona escribe en `BarraFiltros`. `PaginaDocumentos` guarda el texto, espera 350 ms y lo escribe en la URL. El hook `usePeticion` ve el cambio, llama a `listarDocumentos` y entrega la fase y los datos. La página pasa los documentos a `ListaDocumentos`.

### 6.3 Detalle por componente

| Componente (archivo en `src/`) | Responsabilidad | Recibe | Se relaciona con |
|---|---|---|---|
| `App.jsx` | Define rutas, estructura semántica y carga diferida. | `apiSimulada` | Monta todo lo demás. |
| `paginas/PaginaDocumentos.jsx` | Coordina listado, filtros en la URL, paginación y eliminación. | Parámetros de la URL | `BarraFiltros`, `ListaDocumentos`, `Paginacion`, `MensajeEstado`, `DialogoConfirmacion`, servicio de documentos. |
| `paginas/PaginaDetalle.jsx` | Carga 1 documento y ofrece editar o eliminar. | `id` de la ruta | `DetalleDocumento`, `DialogoConfirmacion`, `MensajeEstado`. |
| `paginas/PaginaFormulario.jsx` | Crea o edita según la ruta. Envía y trata los errores del servidor. | `id` opcional de la ruta | `FormularioDocumento`, `MensajeEstado`. |
| `paginas/PaginaNoEncontrada.jsx` | Responde a rutas que no existen. | Nada | `MensajeEstado`. |
| `componentes/Encabezado.jsx` | Navegación principal y marca. | Nada | `BotonTema`, `Icono`, `NavLink` del router. |
| `componentes/BotonTema.jsx` | Alterna modo día y modo noche. | Nada | Hook `useTema`. |
| `componentes/BarraFiltros.jsx` | Búsqueda, filtro por tipo y orden. Es un componente controlado. | `texto`, `tipo`, `orden`, `tipos`, `hayFiltros` y 4 funciones `alCambiar…` | Lo usa `PaginaDocumentos`. |
| `componentes/ListaDocumentos.jsx` | Tabla de documentos, que en móvil se ve como tarjetas. | `documentos`, `tipos`, `actualizando`, `alEliminar` | Dibuja 1 `FilaDocumento` por documento. |
| `componentes/FilaDocumento.jsx` | 1 fila: título, descripción, tipo, fecha, referencia y acciones. | `documento`, `tipos`, `alEliminar` | `EtiquetaTipo`, `Icono`. |
| `componentes/DetalleDocumento.jsx` | Muestra todos los datos de 1 documento. | `documento`, `tipos` | `EtiquetaTipo`, `Icono`. |
| `componentes/FormularioDocumento.jsx` | Formulario de creación y edición con validación por campo y resumen de errores. | `inicial`, `tipos`, `guardando`, `erroresServidor`, `textoGuardar`, `rutaCancelar`, `alGuardar` | `Campo`, utilidades de validación. |
| `componentes/Campo.jsx` | Une etiqueta, control, ayuda, contador y error con sus atributos ARIA. | `id`, `etiqueta`, `ayuda`, `error`, `opcional`, `contador`, `children` como función | Lo usa `FormularioDocumento`. |
| `componentes/MensajeEstado.jsx` | Mensajes de estado: cargando, sin resultados y error. | `tipo`, `titulo`, `detalle`, `children` (acciones) | Lo usan las 4 páginas y `LimiteErrores`. |
| `componentes/DialogoConfirmacion.jsx` | Confirmación de eliminación sobre `<dialog>` nativo. | `abierto`, `titulo`, `textoConfirmar`, `ocupado`, `alConfirmar`, `alCancelar`, `children` | Lo usan `PaginaDocumentos` y `PaginaDetalle`. |
| `componentes/Avisos.jsx` | Avisos de éxito y error en una región viva. | `avisos`, `alCerrar` | Lo monta `ProveedorAvisos`. |
| `componentes/Paginacion.jsx` | Botones Anterior y Siguiente. | `pagina`, `totalPaginas`, `alCambiar` | Lo usa `PaginaDocumentos`. |
| `componentes/EtiquetaTipo.jsx` | Nombre del tipo de documento. | `tipoId`, `tipos` | Lo usan fila y detalle. |
| `componentes/TituloPagina.jsx` | Título `h1`, título de la pestaña y foco al cambiar de ruta. | `children`, `pestana` | Lo usan las 4 páginas. |
| `componentes/Icono.jsx` | 14 iconos SVG propios. | `nombre`, `tamano` | Lo usan 11 archivos entre componentes y páginas. |
| `componentes/LimiteErrores.jsx` | Captura fallas de dibujo y muestra un mensaje simple. | `children` | `MensajeEstado`. |
| `componentes/PanelSimulacion.jsx` | Cambia el modo del simulador y cuenta peticiones. | Nada | `simulacion/control.js`. |
| `contexto/ContextoAvisos.jsx` | Entrega `avisar()` a cualquier componente. | `children` | `Avisos`. |

Hooks propios: `usePeticion` (fase, datos, error, cancelación y reintento), `useRetardo` (pausa de un valor) y `useTema` (tema guardado y preferencia del sistema).

### 6.4 Cómo crece esta estructura

- **Otro recurso (por ejemplo, usuarios).** Agrego `api/usuarios.js` y 1 página. `usePeticion`, `MensajeEstado`, `Campo` y `DialogoConfirmacion` se reutilizan tal cual.
- **Otro campo en el documento.** Lo agrego en `validaciones.js`, en `normalizarDocumento` y como 1 `Campo` más.
- **Login.** Va en `api/cliente.js`, que es el único punto de salida. Ahí se agrega la cabecera de autorización.
- **Subida real de archivos.** Cambia solo `crearDocumento` y `actualizarDocumento`, que pasarían a enviar `multipart/form-data`.

## 7. Endpoints consumidos

### 7.1 Tabla de endpoints

URL base: `VITE_API_URL` (por defecto `/api`). Todas las peticiones envían `Accept: application/json`. Las que llevan cuerpo envían `Content-Type: application/json`.

| Método | URL | Propósito | Parámetros o cuerpo | Información enviada | Información recibida |
|---|---|---|---|---|---|
| GET | `/api/documentos` | Listar, buscar y filtrar. | Consulta: `q`, `tipo`, `orden` (`fecha_desc`, `fecha_asc`, `titulo_asc`), `pagina`, `porPagina`. Todos opcionales. | Solo los parámetros con valor. | `200` con `{ datos: Documento[], total, pagina, porPagina }`. |
| GET | `/api/documentos/{id}` | Ver el detalle o precargar la edición. | Ruta: `id` numérico. | Nada. | `200` con `Documento`. `404` si no existe. |
| POST | `/api/documentos` | Registrar un documento. | Cuerpo: `DocumentoEntrada`. | `titulo`, `tipoId`, `fecha`, `referencia`, `descripcion`, `adjunto`. | `201` con el `Documento` creado. `422` con errores por campo. `409` si la referencia existe. |
| PUT | `/api/documentos/{id}` | Modificar un documento. | Ruta: `id`. Cuerpo: `DocumentoEntrada` completo. | Los mismos 6 campos. | `200` con el `Documento` actualizado. `404`, `409` o `422`. |
| DELETE | `/api/documentos/{id}` | Eliminar un documento. | Ruta: `id`. | Nada. | `204` sin cuerpo. `404` si no existe. |
| GET | `/api/tipos-documento` | Llenar el filtro y el selector del formulario. | Ninguno. | Nada. | `200` con `Tipo[]`. |

### 7.2 Contrato JSON

```json
// Documento
{
  "id": 2,
  "titulo": "Solicitud de reparación de techumbre del patio",
  "tipoId": "oficio",
  "fecha": "2026-08-10",
  "referencia": "OF-2026-014",
  "descripcion": "Oficio dirigido al sostenedor para pedir la reparación de la techumbre antes del invierno.",
  "adjunto": { "nombre": "of-2026-014.pdf", "tipo": "application/pdf", "tamano": 184320 },
  "creadoEn": "2026-12-01T12:00:00.000Z",
  "actualizadoEn": "2026-12-01T12:00:00.000Z"
}

// DocumentoEntrada (POST y PUT): lo mismo sin id, creadoEn ni actualizadoEn. "adjunto" puede ser null.

// Tipo
{ "id": "oficio", "nombre": "Oficio", "descripcion": "Comunicación formal hacia otra institución." }

// Error (400, 404, 405, 409, 422 y 500)
{ "error": { "codigo": "validacion", "mensaje": "Hay campos con errores.", "campos": { "titulo": "Escribe al menos 5 caracteres. Llevas 4." } } }
```

Reglas de los campos:

- `titulo`: de 5 a 120 caracteres.
- `tipoId`: debe existir en `/tipos-documento`.
- `fecha`: formato `AAAA-MM-DD`, entre el año 2000 y el año siguiente al actual.
- `referencia`: de 3 a 30 caracteres con mayúsculas, números y guiones. Es única.
- `descripcion`: de 10 a 500 caracteres.
- `adjunto`: opcional. PDF, DOCX, ODT, JPG o PNG de hasta 5 MB.

Los 6 tipos de documento son los del caso: `memo`, `oficio`, `citacion-apoderados`, `acuerdo-apoderados`, `reunion-comunal` y `permiso-administrativo`.

### 7.3 Dónde está cada cosa

| Pieza | Archivo | Qué hace |
|---|---|---|
| Cliente HTTP | `src/api/cliente.js` | Único lugar con `fetch`. Arma la URL, envía JSON, corta a los 8 s, permite cancelar y traduce errores a `ErrorApi`. |
| Servicio | `src/api/documentos.js` | 1 función por endpoint. Normaliza lo recibido. |
| Estados de interfaz | `src/hooks/usePeticion.js` | Entrega `cargando`, `listo` o `error` y la función `recargar`. |
| API simulada | `src/simulacion/servidor.js` | Reemplaza `fetch` solo para las URL de la API. Los componentes no saben que existe. |
| Reglas de la API simulada | `src/simulacion/rutas.js` | Resuelve cada ruta con los mismos códigos de estado del contrato. |
| Datos de ejemplo | `src/simulacion/semilla.json` | 6 tipos y 18 documentos ficticios. |

Manejo de respuestas en la interfaz:

| Situación | Qué ve la persona |
|---|---|
| Cargando | Indicador con texto «Cargando documentos…» y `role="status"`. |
| Sin resultados | «Ningún documento coincide con la búsqueda» y botón «Limpiar filtros». |
| Sin documentos | «Aún no hay documentos» y botón «Nuevo documento». |
| Error 500 o sin conexión | Mensaje simple y botón «Reintentar». En el formulario, los datos escritos se conservan. |
| Error 404 | «Este documento no existe o fue eliminado» y enlace al listado. |
| Error 409 o 422 | El mensaje aparece en el campo que corresponde y en el resumen de errores. |

### 7.4 Integración por red comprobada

Para probar que el front no depende del simulador, lo compilé con `VITE_API_SIMULADA=false` y `VITE_API_URL=http://localhost:4199/api`. Levanté `scripts/api-local.mjs`, que responde por HTTP con el mismo contrato. Desde el navegador listé, creé, edité y eliminé 1 documento. El servidor registró estas peticiones (`docs/pruebas/integracion-http.txt`):

```
GET /api/tipos-documento -> 200
GET /api/documentos?orden=fecha_desc&pagina=1&porPagina=8 -> 200
POST /api/documentos -> 201
GET /api/documentos/19 -> 200
PUT /api/documentos/19 -> 200
DELETE /api/documentos/19 -> 204
```

En ese build el archivo del simulador ni siquiera se genera. Cómo repetirlo:

```bash
node scripts/api-local.mjs                                  # terminal 1
VITE_API_SIMULADA=false VITE_API_URL=http://localhost:4199/api npm run build
npm run preview -- --port 4184                              # terminal 2
```

El backend de la asignatura Desarrollo Backend trabaja este trimestre con otro caso y no entrega estos endpoints. Por eso la integración real quedó probada contra esta API local y no contra ese backend.

## 8. Accesibilidad y usabilidad

### 8.1 Criterios WCAG 2.1 aplicados

| Criterio | Cómo lo apliqué | Dónde |
|---|---|---|
| 1.3.1 Información y relaciones | `header`, `nav`, `main`, `footer`, 1 solo `h1`, tabla con `th scope`, lista de definición en el detalle. | `App.jsx`, `ListaDocumentos.jsx`, `DetalleDocumento.jsx` |
| 1.4.1 Uso del color | Los errores llevan texto «Error:», icono y borde más grueso. El tipo de documento es texto, no color. | `FormularioDocumento.css` |
| 1.4.3 Contraste mínimo | 34 pares de color medidos en modo día y modo noche. El menor es 4,56:1 en bordes y 5,58:1 en texto. | `scripts/contraste.mjs`, `docs/pruebas/contraste.txt` |
| 1.4.10 Reflujo | Sin desplazamiento horizontal a 320 px. La tabla pasa a tarjetas bajo 1024 px. | `ListaDocumentos.css` línea 71 |
| 1.4.11 Contraste de componentes | Borde de controles 4,56:1 e indicador de foco 4,78:1 o más. | `estilos/base.css` |
| 2.1.1 Teclado | Todo se opera con Tab, Enter, Espacio y Escape. No hay acciones que dependan del mouse. | Bitácora P22, P23 y P36 |
| 2.4.1 Evitar bloques | Enlace «Saltar al contenido» como primer elemento. | `App.jsx` línea 19 |
| 2.4.2 Página titulada | Cada ruta cambia el título de la pestaña. | `TituloPagina.jsx` |
| 2.4.3 Orden del foco | Al cambiar de ruta el foco va al `h1`. El diálogo atrapa el foco y lo devuelve. Tras eliminar, el foco va al resumen. | `TituloPagina.jsx` línea 15, `PaginaDocumentos.jsx` línea 91 |
| 2.4.7 Foco visible | Contorno de 3 px en todo elemento enfocado con teclado. | `estilos/base.css` línea 98 |
| 2.5.5 Tamaño del objetivo | Botones y controles de 40 px de alto o más. | `estilos/base.css` |
| 3.3.1 y 3.3.3 Errores y sugerencias | Cada mensaje dice qué se espera y da un ejemplo. | `validaciones.js` |
| 3.3.2 Etiquetas | Todos los controles tienen `label` visible. Las ayudas se asocian con `aria-describedby`. | `Campo.jsx` línea 15 |
| 4.1.2 Nombre, función, valor | `aria-invalid`, `aria-pressed`, `aria-busy`, `aria-current` y `aria-label` con el título del documento en cada acción. | `FilaDocumento.jsx` línea 28 |
| 4.1.3 Mensajes de estado | Avisos en `role="status"`, errores en `role="alert"`, resumen de resultados como región viva. | `Avisos.jsx` línea 7 |

También respeto `prefers-reduced-motion` y `prefers-color-scheme`. El modo noche se activa con el botón del encabezado y se recuerda.

### 8.2 Pruebas realizadas y mejoras derivadas

Recorrí 48 casos en Chrome (sección 13). De ahí salieron 4 hallazgos, todos corregidos y verificados:

| N.º | Criterio evaluado | Problema identificado | Mejora implementada | Verificación |
|---|---|---|---|---|
| H1 | 1.4.10 Reflujo | A 1280 px la tabla se desbordaba y el botón Eliminar quedaba cortado. | Moví la descripción bajo el título y quité 1 columna. | El ancho del documento iguala al de la ventana en 320, 390, 768 y 1280 px. |
| H2 | Prevención de errores | Tras corregir un campo, el primer clic en Guardar no hacía nada. | No revalido el campo si el foco pasa a un botón. | Caso P18: guardo con 1 clic después de corregir. |
| H3 | Entrada de datos | Al teclear rápido el buscador perdía letras. | Estado local y pausa de 350 ms. | Caso P03 y `docs/mediciones/problema-buscador.md`. |
| H4 | 2.4.3 Orden del foco | Después de eliminar, el foco quedaba en `body`. | Llevo el foco al resumen cuando el diálogo ya cerró. | Caso P24: el foco queda en el resumen. |

### 8.3 Revisión con una persona externa

Está **pendiente**. No alcancé a hacerla antes de esta entrega y no voy a presentar una prueba que no ocurrió. Dejé el protocolo con 5 tareas y la tabla de registro en `docs/revision-con-usuario.md`. Las pruebas de esta sección las hice yo con un navegador automatizado. No probé con lector de pantalla ni con personas con discapacidad.

## 9. Buenas prácticas aplicadas al proyecto

Son 15. Cada una indica propósito, cómo la apliqué, dónde verla y por qué conviene.

| N.º | Práctica | Propósito | Aplicación | Evidencia (archivo y línea) | Justificación técnica |
|---|---|---|---|---|---|
| 1 | Nomenclatura coherente en español | Leer el código sin traducir. | Componentes en `PascalCase`, funciones y variables en `camelCase`, eventos como `alGuardar`, hooks como `useAlgo`, CSS en BEM. | `src/componentes/FormularioDocumento.jsx` línea 14; `src/componentes/ListaDocumentos.css` (`.lista__fila`) | Un solo criterio de nombres baja el costo de entrar al proyecto. |
| 2 | Estructura de carpetas por responsabilidad | Saber dónde va cada cosa. | 7 carpetas en `src/`: `api`, `simulacion`, `paginas`, `componentes`, `contexto`, `hooks`, `utilidades`. | Sección 5 | Los cambios quedan acotados a 1 carpeta. |
| 3 | Separación entre páginas y componentes de presentación | Reutilizar y probar la interfaz sin red. | Solo las páginas importan el servicio. Los componentes reciben props. | `src/paginas/PaginaDocumentos.jsx` línea 3; `src/componentes/BarraFiltros.jsx` línea 11 | Menos acoplamiento: cambiar la API no toca la presentación. |
| 4 | Capa de servicio única | Tener 1 solo punto de salida a la red. | Todo `fetch` pasa por `pedir()`. La URL base viene de una variable de entorno. | `src/api/cliente.js` líneas 1 y 46 | Tiempo máximo, errores y futura autenticación se resuelven 1 vez. |
| 5 | Reutilización por composición | No duplicar interfaz. | 1 formulario para crear y editar. 1 componente para 3 estados. 1 diálogo para 2 pantallas. | `src/paginas/PaginaFormulario.jsx` línea 12; `src/componentes/MensajeEstado.jsx` línea 7 | Un arreglo se hace 1 vez y llega a todos los usos. |
| 6 | Estado mínimo y en el lugar correcto | Evitar estados duplicados que se desincronizan. | Los filtros viven en la URL. El estado del servidor vive en `usePeticion`. El estado global se limita a los avisos. | `src/paginas/PaginaDocumentos.jsx` línea 43; `src/hooks/usePeticion.js` línea 6 | Los filtros sobreviven al botón Atrás y se pueden compartir por enlace. |
| 7 | Validación centralizada con mensajes útiles | Que la persona sepa qué corregir. | 1 módulo con límites y reglas. El formulario y la API simulada usan el mismo. | `src/utilidades/validaciones.js` líneas 4 y 74 | Una sola fuente de reglas evita que front y simulador discrepen. |
| 8 | Tratamiento de errores en capas | No mostrar pantallas rotas ni mensajes técnicos. | `ErrorApi` con mensajes propios, `MensajeEstado` con Reintentar y `LimiteErrores` para fallas de dibujo. | `src/api/cliente.js` líneas 4 y 37; `src/componentes/LimiteErrores.jsx` línea 8 | Cada capa atiende el error que conoce y la interfaz siempre ofrece una salida. |
| 9 | Accesibilidad desde el componente | Que cada pieza nazca accesible. | `Campo` asocia ayuda y error. El diálogo usa `<dialog>` nativo. Los avisos usan regiones vivas. | `src/componentes/Campo.jsx` línea 15; `src/componentes/DialogoConfirmacion.jsx` línea 12 | Resolverlo en el componente base lo propaga a todos sus usos. |
| 10 | Seguridad por defecto | Reducir superficie de ataque sin depender de la memoria del programador. | CSP en `index.html`, normalización de lo recibido y cero HTML inyectado. | `index.html` línea 7; `src/utilidades/sanitizar.js` línea 31 | Los controles están en puntos únicos por los que pasa todo. |
| 11 | Optimización medida | Mejorar con datos y no por intuición. | 4 optimizaciones con medición antes y después. | `docs/mediciones/optimizaciones.md`; `src/App.jsx` líneas 10 a 13 | Medir evita optimizar lo que no importa y detecta regresiones. |
| 12 | Pruebas automáticas de la lógica | Cambiar código sin miedo. | 51 pruebas unitarias de validación, sanitización, cliente HTTP, servicio y API simulada. | `src/utilidades/validaciones.test.js`; `src/simulacion/rutas.test.js` | La lógica pura se prueba en milisegundos y sin navegador. |
| 13 | Configuración fuera del código | Cambiar de entorno sin editar archivos fuente. | 3 variables `VITE_` documentadas y `.env` ignorado por git. | `.env.example`; `src/main.jsx` línea 7 | El mismo código sirve para desarrollo, demostración y backend real. |
| 14 | Commits pequeños y ramas por tema | Dejar una historia que se pueda leer y revertir. | 1 rama por frente de trabajo, integrada con `merge --no-ff`. | `git log --graph --oneline` | Cada cambio queda aislado y con su motivo. |
| 15 | Documentación junto al código | Que un tercero pueda continuar. | README completo, comentarios breves solo donde el motivo no es evidente, bitácora y mediciones en `docs/`. | `src/componentes/FormularioDocumento.jsx` línea 31 | El comentario explica el porqué; el qué ya lo dice el código. |

## 10. Seguridad

Una aplicación Frontend no puede proteger los datos por sí sola: quien controla el navegador controla el código. La validación del front mejora la experiencia y filtra errores, pero el backend debe validar todo de nuevo. Con eso claro, estas son las medidas que sí dependen del Frontend:

| N.º | Medida | Riesgo que reduce | Dónde | Cómo lo verifiqué |
|---|---|---|---|---|
| 1 | Validación de cada campo antes de enviar: largo, formato, fecha real y tipo permitido. | Datos inválidos o malformados en el sistema. | `src/utilidades/validaciones.js` | 14 pruebas unitarias y casos P10 a P12. |
| 2 | Sanitización de entradas: quito caracteres de control y de dirección de texto, espacios repetidos y corto el largo. Rechazo `<` y `>`. | Inyección de marcado y texto engañoso. | `src/utilidades/sanitizar.js` línea 4; `validaciones.js` línea 22 | Caso P11: «No uses los símbolos < y >». |
| 3 | Sin `dangerouslySetInnerHTML` ni `innerHTML`. Todo dato se dibuja como texto y React lo escapa. | XSS almacenado o reflejado. | Todo `src/` (`grep -r dangerouslySetInnerHTML src` no encuentra nada) | Casos P31 y P32: un título con `<img onerror>` se ve como texto y no se ejecuta. |
| 4 | Normalización de lo que llega de la API: tomo solo los campos del contrato y fuerzo su tipo. | Datos inesperados o maliciosos desde el servidor. | `src/utilidades/sanitizar.js` línea 31; `src/api/documentos.js` línea 4 | Caso P32: un campo extra no aparece en pantalla. 3 pruebas unitarias. |
| 5 | Política de seguridad de contenido (CSP): solo scripts, estilos y conexiones del propio origen. Sin scripts en línea. | Ejecución de código inyectado y fuga de datos a otros sitios. | `index.html` línea 7; `vite.config.js` línea 6 | Caso P33: un script en línea no se ejecuta. Caso P34: una conexión a otro origen queda bloqueada. |
| 6 | Errores sin detalle técnico: el mensaje al usuario sale de una lista propia, nunca del texto del servidor. | Exposición de rutas, consultas SQL o trazas. | `src/api/cliente.js` líneas 4 y 37 | Prueba «no muestra el mensaje técnico del servidor» y caso P25. |
| 7 | Validación de archivos: extensión, tipo MIME coherente, tamaño máximo de 5 MB y archivo no vacío. Limpio el nombre. | Subida de ejecutables, archivos enormes o nombres con rutas. | `src/utilidades/validaciones.js` línea 48 | 5 pruebas unitarias y casos P13 a P16. |
| 8 | Sin credenciales ni datos sensibles en el repositorio. `.env` ignorado y `.env.example` sin secretos. Datos de ejemplo ficticios y sin nombres de personas. | Fuga de claves y de datos personales. | `.gitignore`; `.env.example`; `src/simulacion/semilla.json` | Revisé el historial completo con `git log -p`. |
| 9 | Tiempo máximo de 8 s y cancelación de peticiones. | Interfaz colgada y respuestas viejas que pisan a las nuevas. | `src/api/cliente.js` línea 52; `src/hooks/usePeticion.js` línea 18 | Prueba de cancelación y medición de la búsqueda. |
| 10 | Identificadores codificados con `encodeURIComponent` y parámetros armados con `URLSearchParams`. | Manipulación de la URL de la API. | `src/api/documentos.js`; `src/api/cliente.js` | Prueba «arma la URL con la base y omite parámetros vacíos». |
| 11 | Confirmación antes de eliminar, con el foco inicial en Cancelar. | Pérdida de datos por un clic o un Enter accidental. | `src/componentes/DialogoConfirmacion.jsx` línea 13 | Casos P22 y P23. |
| 12 | `<meta name="referrer" content="no-referrer">` y ningún recurso de terceros. | Fuga de la URL visitada y dependencia de servidores ajenos. | `index.html` | El build no carga ningún recurso de otro dominio. |

Decisiones y límites que dejo declarados:

- **CSP en desarrollo.** Vite necesita estilos y scripts en línea para la recarga en caliente. El plugin `ajustarCsp` los permite solo con `npm run dev`. El build conserva la política estricta.
- **CSP por `meta`.** Algunas directivas, como `frame-ancestors`, solo funcionan como cabecera HTTP. En un hosting propio conviene enviar la CSP como cabecera.
- **Sin login.** La pauta no lo pide y el docente confirmó en clase que no hay autenticación. Hoy cualquiera con la URL ve los documentos. Es la primera mejora del plan (sección 16).
- **localStorage.** La API simulada guarda ahí datos ficticios. Con un backend real no guardaría documentos en el navegador.
- **Adjuntos.** En esta versión el front envía solo nombre, tipo y tamaño. El backend debe revisar el contenido real del archivo.

## 11. Optimizaciones

Medí todo sobre el build de producción. El método y la salida original están en `docs/mediciones/optimizaciones.md`.

| N.º | Situación inicial | Optimización aplicada | Antes | Después | Beneficio |
|---|---|---|---|---|---|
| 1 | Cada tecla en el buscador lanzaba 1 petición. | Estado local y pausa de 350 ms (`useRetardo`). Las peticiones superadas se cancelan con `AbortController`. | 8 peticiones al escribir `citacion` | 1 petición | 87,5 % menos peticiones. |
| 2 | Cada tecla redibujaba todas las filas de la tabla. | `memo` en `ListaDocumentos` y `FilaDocumento`, con props estables. | 132 redibujados de fila | 4 redibujados | 97 % menos trabajo de dibujo al escribir. |
| 3 | Todas las pantallas viajaban en el paquete inicial. | Carga diferida con `lazy` y `Suspense` del detalle, el formulario, la página 404 y el simulador. | 200,88 kB de JS y 13,50 kB de CSS | 187,94 kB de JS y 10,99 kB de CSS | 6,4 % menos JS y 18,6 % menos CSS en la primera carga. |
| 4 | Cada pantalla volvía a pedir los tipos de documento. | Caché en memoria de la promesa en `listarTipos`. Si la petición falla, la caché se borra. | 6 peticiones en el recorrido listado, detalle, editar, listado | 3 peticiones | 50 % menos peticiones al navegar. |

Otras decisiones de eficiencia que no medí por separado. No uso fuentes web ni imágenes, así que hay 0 peticiones extra. Los iconos son SVG en línea. El servidor pagina de a 8 documentos. Con backend real, el simulador queda fuera del build.

Regresiones: después de cada optimización corrí las 51 pruebas unitarias y repetí la búsqueda. El resultado funcional fue el mismo antes y después.

La mejora del paquete inicial es modesta porque React y React Router pesan cerca de 180 kB y son necesarios desde la primera pantalla. El ahorro crecerá cuando la aplicación sume pantallas.

## 12. Problemas técnicos resueltos

### 12.1 El buscador perdía letras al teclear rápido

**Problema.** Escribí `citacion` en el buscador sin pausa entre teclas y el campo quedó con `ctcon`. La lista mostró «Sin resultados». En otra corrida quedó `ciacon`.

**Causa.** El campo era un componente controlado cuyo valor venía de la URL (`useSearchParams`). Yo había activado la opción `v7_startTransition` de React Router para prepararme para la versión 7. Con esa opción, el router envuelve sus actualizaciones en `startTransition`, que React trata como de baja prioridad. Entre 2 teclas seguidas, React volvía a dibujar el campo con el valor antiguo de la URL y la letra recién escrita se perdía.

**Cómo lo confirmé.** Probé 3 variantes con el mismo guion (`docs/mediciones/problema-buscador.md`):

| Variante | Tecleo rápido | Tecleo con 150 ms entre teclas |
|---|---|---|
| Campo atado a la URL, con `v7_startTransition` | `ctcon` y `ciacon` | `citacion` |
| Campo atado a la URL, sin `v7_startTransition` | `citacion` | `citacion` |
| Estado local y pausa de 350 ms, con `v7_startTransition` | `citacion` | `citacion` |

**Alternativas consideradas.**

| Alternativa | Corrige la pérdida | Peticiones por palabra de 8 letras | Filtros en la URL | Compatible con React Router 7 | Decisión |
|---|---|---|---|---|---|
| A. Quitar `v7_startTransition` | Sí | 8 | Sí | No: el problema vuelve al actualizar | Descartada |
| B. Campo no controlado con `defaultValue` | Sí | 8 | Sí | Sí | Descartada: «Limpiar filtros» no podría vaciar el campo sin tocar el DOM a mano |
| C. Estado local en el campo y sincronizar la URL con pausa | Sí | 1 | Sí | Sí | Elegida |

**Solución.** El texto del buscador vive en un `useState` de `PaginaDocumentos`. El hook `useRetardo` entrega el valor cuando pasan 350 ms sin cambios, y recién ahí se escribe en la URL. Un segundo efecto copia la URL al campo cuando cambia por fuera, por ejemplo con el botón Atrás (`src/paginas/PaginaDocumentos.jsx`, líneas 53 a 63).

**Resultado.** El campo conserva las 8 letras a cualquier velocidad. Las peticiones bajaron de 8 a 1. Los filtros siguen en la URL.

**Aprendizaje.** Un campo de texto controlado debe leer su valor de un estado que se actualice de inmediato. La URL, un contexto lento o una transición no sirven como fuente directa. Aprendí también que activar una opción «para el futuro» cambia el comportamiento de hoy, y que hay que probar a velocidad real y no solo paso a paso.

**Riesgos futuros.** Si alguien agrega otro campo de texto ligado a la URL, debe usar el mismo patrón. Dejé un comentario en el código. La pausa de 350 ms es un compromiso: más corta gasta peticiones, más larga se siente lenta.

**Mantenibilidad.** La solución agregó 1 hook de 12 líneas, reutilizable, y no cambió `BarraFiltros`, que sigue siendo un componente controlado simple.

### 12.2 El primer clic en Guardar se perdía

**Problema.** Con un error visible en un campo, lo corregía y hacía clic en «Registrar documento». No pasaba nada. Al segundo clic guardaba.

**Causa.** Al salir del campo se disparaba `blur`, el formulario revalidaba, el error desaparecía y todo lo de abajo subía unos píxeles. El botón ya no estaba bajo el puntero cuando llegaba el `mouseup`, así que el navegador no generaba el `click`.

**Alternativas.** (A) Reservar siempre el espacio del mensaje de error: deja huecos en el formulario. (B) Validar solo al enviar: se pierde la ayuda temprana. (C) No revalidar en `blur` cuando el foco va a un botón o enlace: mantiene la validación temprana y evita el salto justo antes del clic.

**Solución.** Opción C, con `evento.relatedTarget` (`src/componentes/FormularioDocumento.jsx`, línea 33). El envío valida todo de todas formas.

**Resultado.** Caso P18 de la bitácora: corrijo la referencia repetida y guardo con 1 clic.

**Aprendizaje.** Cualquier cambio de tamaño provocado por `blur` puede robar un clic. Lo encontré solo porque probé el flujo completo en un navegador y no componente por componente.

### 12.3 Cómo comparto estas soluciones

Trabajé solo, así que no hubo equipo al que traspasarlas en persona. Las dejé donde un próximo integrante las va a encontrar: en esta sección, en los mensajes de commit (`git log --grep "letras"`) y en un comentario breve junto al código.

## 13. Pruebas

| Tipo | Cantidad | Resultado | Evidencia |
|---|---|---|---|
| Unitarias (Vitest) | 51 en 4 archivos | 51 pasan | `npm test` |
| Interfaz en Chrome 155, build de producción | 48 casos | 48 cumplen, consola sin errores | `docs/bitacora-pruebas.md` |
| Contraste WCAG 2.1 | 34 pares de color | 34 cumplen | `docs/pruebas/contraste.txt` |
| Integración por red | 6 endpoints | Todos responden y la interfaz refleja los cambios | `docs/pruebas/integracion-http.txt` |

Las pruebas unitarias cubren validaciones (14), sanitización y fechas (10), API simulada (16) y cliente HTTP con servicio (11).

Las pruebas de interfaz cubren listado y filtros (8 casos), detalle (1) y el ciclo de crear, validar, editar y eliminar (15). Siguen errores de la API (6), seguridad (5) y accesibilidad (8). Cierran con diseño adaptable en 320, 390, 768 y 1280 px (5). Hay 24 capturas en `docs/capturas/`.

| Móvil (390 px) | Tableta (768 px) | Escritorio (1280 px) |
|---|---|---|
| ![Listado en móvil](docs/capturas/movil-listado.png) | ![Listado en tableta](docs/capturas/tableta-listado.png) | ![Listado en escritorio](docs/capturas/escritorio-listado.png) |

Lo que no probé: Firefox, Safari, lectores de pantalla y personas reales. Tampoco hay pruebas automáticas de componentes; las propongo en la sección 16.

## 14. Control de versiones

Usé Git desde el primer archivo. El repositorio local tiene commits pequeños, en español y con el motivo del cambio.

**Estrategia de ramas.** `main` siempre queda en un estado que compila y pasa las pruebas. Cada frente de trabajo va en su rama y entra a `main` con `git merge --no-ff`, para que la historia muestre qué commits pertenecen a cada tema.

| Rama | Contenido |
|---|---|
| `feature/api-simulada` | Validaciones, API simulada, cliente HTTP y servicio, con sus pruebas. |
| `feature/interfaz-crud` | Componentes, páginas, estilos y la corrección del clic perdido. |
| `mejora/optimizaciones` | Las 4 optimizaciones, 1 por commit, y las mediciones. |
| `feature/accesibilidad` | Corrección del foco, pruebas de interfaz, contraste y capturas. |
| `docs/documentacion` | Despliegue, API local, README y bitácora. |

**Convención de mensajes.** Primera línea en primera persona y presente, de menos de 72 caracteres, que dice qué cambia. Cuerpo opcional con el porqué. Ejemplo:

```
Optimizo la búsqueda con estado local y pausa de 350 ms

El buscador ya no escribe en la URL en cada tecla. Corrige la
pérdida de letras al teclear rápido y baja de 8 a 1 las peticiones
al escribir una palabra de 8 letras.
```

**Revisión de cambios.** Antes de cada merge corrí `npm test` y `npm run build`. Como trabajé solo, no hubo pull requests ni conflictos que resolver. Si el proyecto suma integrantes, la regla que propongo es: 1 pull request por rama, revisión de otra persona y `main` protegida.

**Participación.** El trabajo es individual. Todos los commits son míos y llevan una línea `Co-Authored-By` que declara la asistencia de IA (sección 18).

Para ver la historia: `git log --graph --oneline --all`.

## 15. Despliegue

El resultado de `npm run build` es una carpeta `dist/` con archivos estáticos. No necesita servidor de aplicaciones. Usé `HashRouter` y rutas relativas (`base: './'`) para que funcione en cualquier subcarpeta y sin reglas de redirección.

**Estado.** No publiqué la aplicación en un servidor público. Dejé el proceso reproducible y lo verifiqué en local con el build de producción.

### 15.1 Despliegue local verificado

```bash
npm ci
npm test
npm run build
npm run preview -- --port 4183
```

Verificación posterior: sobre ese build corrí los 48 casos de `scripts/pruebas-interfaz.sh`. Los 48 cumplen y la consola no muestra errores ni bloqueos de la CSP.

### 15.2 GitHub Pages

Publiqué la aplicación el 13 de diciembre de 2026 en https://borisisla-orion.github.io/gestor-documental/. El flujo terminó sin errores. Abrí la página publicada y cargó el listado con los 18 documentos de ejemplo, sin errores en la consola. Los 48 casos de interfaz los corrí sobre el build local, no sobre esta dirección.

Pasos que seguí:

1. Subir el repositorio a GitHub.
2. En Settings, Pages, elegir «GitHub Actions» como fuente.
3. En la pestaña Actions, ejecutar a mano el flujo «Desplegar en GitHub Pages» (`.github/workflows/desplegar.yml`). El flujo instala, corre las pruebas, compila y publica `dist/`.
4. Abrir la URL que entrega el flujo y revisar la lista de abajo.

El flujo solo se ejecuta a mano (`workflow_dispatch`), así nada se publica por accidente al hacer push.

### 15.3 Otro hosting estático

Sirve cualquiera: Netlify, Vercel, Cloudflare Pages o un Apache o Nginx del municipio. Comando de build: `npm run build`. Carpeta a publicar: `dist`. No hacen falta redirecciones.

### 15.4 Revisión después de desplegar

1. La página carga y muestra «18 documentos».
2. La consola no tiene errores ni mensajes de «Content Security Policy».
3. Crear, editar y eliminar 1 documento de prueba.
4. Recargar: los cambios siguen ahí.
5. Probar una URL con filtro, por ejemplo `#/?tipo=oficio`.
6. Con backend real: revisar en la pestaña Red que las peticiones van a `VITE_API_URL` y responden 200.

## 16. Retrospectiva y mejora continua

### 16.1 Qué funcionó y qué no

- **Funcionó:** definir el contrato de la API y los componentes antes de programar. El simulador me dejó avanzar sin backend y con el mismo `fetch` que usará la integración real.
- **Funcionó:** probar en un navegador real sobre el build. Los 4 hallazgos de la sección 8.2 no aparecían en las pruebas unitarias.
- **No funcionó:** dejar la revisión con una persona externa para el final. No alcancé a hacerla.
- **No funcionó:** activar una opción del router sin probar el efecto. Me costó el problema 12.1.

### 16.2 Oportunidades de mejora

Prioricé con 2 criterios: impacto en el equipo directivo y esfuerzo. Lo de alto impacto y bajo esfuerzo lo apliqué en esta entrega.

| N.º | Situación o problema | Mejora propuesta | Prioridad | Responsable propuesto | Acción a realizar | Estado |
|---|---|---|---|---|---|---|
| 1 | El buscador perdía letras y lanzaba 1 petición por tecla. | Estado local y pausa de 350 ms. | Alta | Boris Isla (Frontend) | Implementar `useRetardo` y medir antes y después. | **Aplicada** |
| 2 | Tras eliminar, el foco se perdía y el teclado volvía al inicio de la página. | Llevar el foco al resumen de resultados. | Alta | Boris Isla (Frontend) | Enfocar el resumen cuando el diálogo cierra. | **Aplicada** |
| 3 | No hay revisión con una persona del equipo directivo o externa. | Sesión de 5 tareas con 1 persona y registro de hallazgos. | Alta | Boris Isla, con 1 persona externa | Ejecutar `docs/revision-con-usuario.md` y aplicar al menos 1 mejora. | Pendiente |
| 4 | Cualquiera con la URL puede ver y borrar documentos. | Inicio de sesión y roles (dirección, secretaría, solo lectura). | Alta | Equipo Backend y Boris Isla | Definir el endpoint de autenticación y agregar la cabecera en `api/cliente.js`. | Próxima iteración |
| 5 | El adjunto guarda solo nombre y tamaño. | Subida y descarga real del archivo. | Media | Equipo Backend y Boris Isla | Acordar `multipart/form-data` y el límite de tamaño; adaptar el servicio. | Próxima iteración |
| 6 | Los componentes no tienen pruebas automáticas. | Pruebas de componentes y ejecución en cada push. | Media | Boris Isla | Agregar Testing Library y un flujo de CI que corra `npm test` y `npm run build`. | Próxima iteración |
| 7 | Una eliminación no se puede deshacer. | Papelera con restauración por 30 días. | Baja | Equipo Backend | Borrado lógico en la API y vista de papelera en el front. | Por evaluar con la escuela |

### 16.3 Mejora aplicada y evidencia de su efecto

Apliqué las mejoras 1 y 2.

| Mejora | Antes | Después | Evidencia |
|---|---|---|---|
| 1. Buscador | `citacion` quedaba como `ctcon`; 8 peticiones | `citacion` completo; 1 petición | `docs/mediciones/problema-buscador.md` |
| 2. Foco tras eliminar | El foco quedaba en `body` | El foco queda en el resumen «18 documentos» | Bitácora, caso P24 |

### 16.4 Cómo tomé la decisión y cómo participó el equipo

El trabajo es individual, así que la retrospectiva la hice solo, al cerrar cada rama. Anoté qué falló y qué haría distinto, y ordené las mejoras por impacto y esfuerzo. Apliqué primero la 1 porque afectaba la tarea más frecuente del equipo directivo, que es buscar un documento. En la tabla propongo responsables por rol para una siguiente iteración con equipo de Backend.

Acciones para la próxima iteración: hacer la revisión con 1 persona en la primera semana y no al final, acordar el contrato de autenticación con Backend, y sumar CI antes de agregar funciones nuevas.

## 17. Supuestos y límites

- **Caso.** Construí el caso de la pauta escrita publicada en EVA (Gestor Documental, Chorombo Bajo). En la clase del 30 de noviembre se leyó una pauta distinta; tomé como vigente el PDF de la plataforma.
- **Framework.** La pauta dice «el framework definido por el docente». En clase quedó libre y con React como recomendación.
- **Campos del documento.** La ficha del cliente no los define. Propuse título, tipo, fecha, referencia, descripción y adjunto opcional.
- **Sin login ni roles.** La pauta no los pide.
- **Datos.** Todos los documentos de ejemplo son ficticios. No incluyo nombres, correos ni teléfonos de personas de la escuela.
- **Despliegue público y repositorio remoto.** Hechos el 13 de diciembre de 2026. El repositorio es público y la aplicación está en GitHub Pages (sección 15.2).
- **Revisión con persona externa.** Pendiente (sección 8.3).

## 18. Declaración de uso de inteligencia artificial

Usé Claude (Anthropic), mediante Claude Code, en gran parte de este trabajo. La herramienta generó la mayor parte del código, las pruebas, las mediciones y la primera redacción de esta documentación, a partir de mis instrucciones y de la pauta. Las mediciones, las capturas y los resultados de pruebas salen de ejecuciones reales hechas en mi computador el 13 de diciembre de 2026. Revisé el resultado y respondo por él.

La aplicación no usa ningún servicio de inteligencia artificial al ejecutarse. No hay imágenes generadas con IA: los iconos son trazos SVG simples.

## 19. Referencias

Meta Platforms. (2024). *React: Referencia de la API* (versión 18.3). https://es.react.dev/reference/react

Mozilla Developer Network. (2025). *Content Security Policy (CSP)*. https://developer.mozilla.org/es/docs/Web/HTTP/Guides/CSP

OWASP Foundation. (2021). *OWASP Top 10: 2021*. https://owasp.org/Top10/es/

Remix Software. (2024). *React Router: Future flags* (versión 6). https://reactrouter.com/6.30.0/upgrading/future

VoidZero. (2024). *Vite: Variables de entorno y modos* (versión 5). https://v5.vite.dev/guide/env-and-mode

World Wide Web Consortium. (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. https://www.w3.org/TR/WCAG21/
