#!/bin/bash
# Bitácora de pruebas de interfaz. Recorre la aplicación en Chrome con agent-browser.
# Uso: npm run build && npm run preview -- --port 4183   (en otra terminal)
#      scripts/pruebas-interfaz.sh http://localhost:4183 carpeta-con-archivos-de-prueba
URL="${1:-http://localhost:4183}"
ARCHIVOS="${2:-/tmp}"
CAPTURAS="$(cd "$(dirname "$0")/.." && pwd)/docs/capturas"
export AGENT_BROWSER_SESSION=gd-pruebas

ab() { agent-browser "$@" >/dev/null 2>&1; }
js() { agent-browser eval "$1" 2>&1 | tail -1; }
texto() { agent-browser get text "$1" 2>&1 | tr '\n' ' ' | sed 's/  */ /g; s/ $//'; }
ir() { ab open "$URL/#$1"; ab wait "${2:-500}"; }
esperar() { ab wait --text "$1"; }
boton() { ab find role button click --name "$1"; }
fecha() { ab focus "#campo-fecha"; for tecla in $(echo "$1" | fold -w1); do ab press "$tecla"; done; }
escribir() { ab focus "$1"; for tecla in $(echo "$2" | fold -w1); do ab press "$tecla"; done; }
modo() { js "(() => { const s = document.querySelector('#simulador-modo'); const fijar = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; fijar.call(s, '$1'); s.dispatchEvent(new Event('change', { bubbles: true })); return s.value })()" >/dev/null; }
contador() { js "document.querySelector('[data-prueba=contador-peticiones]').textContent"; }
caso() { printf '%s | %s | %s\n' "$1" "$2" "$3"; }
captura() { ab screenshot "$CAPTURAS/$1.png"; }

ab open "$URL/"; ab set viewport 1280 800; ab set media light
js "localStorage.clear(); 1" >/dev/null; ab reload; esperar "18 documentos"; ab wait 400

echo "== Listado, búsqueda y filtros"
caso P01 "Carga inicial" "resumen=$(texto .resumen); filas=$(js "document.querySelectorAll('.lista__fila').length"); paginacion=$(texto .paginacion__estado); peticiones=$(contador)"
captura escritorio-listado
ab select "#filtro-tipo" "oficio"; ab wait 700
caso P02 "Filtro por tipo Oficio" "resumen=$(texto .resumen); url=$(agent-browser get url | tail -1); tipos_en_filas=$(js "[...new Set([...document.querySelectorAll('.lista__fila .etiqueta-tipo')].map(e => e.textContent))].join(',')")"
boton "Limpiar filtros"; ab wait 700
escribir "#filtro-texto" "kermes"; ab wait 1200
caso P03 "Búsqueda «kermes» sin tilde" "valor=$(agent-browser get value '#filtro-texto' | tail -1); resumen=$(texto .resumen); titulo=$(texto '.lista__titulo a')"
captura escritorio-busqueda
ab fill "#filtro-texto" "zzzz"; ab wait 1200
caso P04 "Búsqueda sin resultados" "resumen=$(texto .resumen); mensaje=$(texto .mensaje-estado__titulo)"
captura escritorio-sin-resultados
js "document.querySelector('.mensaje-estado .boton').click(); 1" >/dev/null; ab wait 900
caso P05 "Limpiar filtros desde el mensaje vacío" "resumen=$(texto .resumen); valor_buscador=[$(agent-browser get value '#filtro-texto' | tail -1)]"
ab select "#filtro-orden" "titulo_asc"; ab wait 700
caso P06 "Orden por título A-Z" "primera=$(texto '.lista__titulo a'); url=$(agent-browser get url | tail -1)"
ab select "#filtro-orden" "fecha_desc"; ab wait 700
boton "Siguiente"; ab wait 700
caso P07 "Paginación: Siguiente" "paginacion=$(texto .paginacion__estado); url=$(agent-browser get url | tail -1); filas=$(js "document.querySelectorAll('.lista__fila').length")"
boton "Siguiente"; ab wait 700
caso P08 "Última página" "paginacion=$(texto .paginacion__estado); filas=$(js "document.querySelectorAll('.lista__fila').length"); siguiente_deshabilitado=$(js "document.querySelectorAll('.paginacion button')[1].disabled")"

echo "== Detalle"
ir "/"; esperar "18 documentos"
js "document.querySelector('.lista__titulo a').click(); 1" >/dev/null; esperar "Última modificación"; ab wait 300
caso P09 "Detalle desde el listado" "h1=$(texto h1); foco=$(js "document.activeElement.tagName"); pestana=$(agent-browser get title | tail -1); datos=$(js "document.querySelectorAll('.detalle dt').length")"
captura escritorio-detalle

echo "== Crear, validar, editar y eliminar"
ir "/documentos/nuevo"; esperar "Registrar documento"
boton "Registrar documento"; ab wait 400
caso P10 "Enviar formulario vacío" "resumen=$(texto .formulario__resumen-titulo); errores=$(js "document.querySelectorAll('.campo__error').length"); foco=$(js "document.activeElement.className"); invalidos=$(js "document.querySelectorAll('[aria-invalid=true]').length")"
captura escritorio-formulario-errores
ab fill "#campo-titulo" "<script>alert(1)</script>"; ab press Tab; ab wait 200
caso P11 "Título con etiquetas HTML" "error=$(texto '#campo-titulo-error')"
ab fill "#campo-titulo" "Acta"; ab press Tab; ab wait 200
caso P12 "Título de 4 caracteres" "error=$(texto '#campo-titulo-error')"
ab upload "#campo-adjunto" "$ARCHIVOS/programa.exe"; ab wait 300
caso P13 "Adjuntar un .exe" "error=$(texto '#campo-adjunto-error')"
ab upload "#campo-adjunto" "$ARCHIVOS/grande.pdf"; ab wait 300
caso P14 "Adjuntar un PDF de 6 MB" "error=$(texto '#campo-adjunto-error')"
ab upload "#campo-adjunto" "$ARCHIVOS/falso.pdf"; ab wait 300
caso P15 "Adjuntar un PDF vacío" "error=$(texto '#campo-adjunto-error')"
ab upload "#campo-adjunto" "$ARCHIVOS/acta-prueba.pdf"; ab wait 300
caso P16 "Adjuntar un PDF válido" "adjunto=$(texto .formulario__adjunto); error_presente=$(js "Boolean(document.querySelector('#campo-adjunto-error'))")"
ab fill "#campo-titulo" "Compra de materiales de aseo"; ab select "#campo-tipoId" "memo"; fecha 10122026
ab fill "#campo-referencia" "of-2026-014"; ab fill "#campo-descripcion" "Detalle de la compra mensual de materiales de aseo."
boton "Registrar documento"; ab wait 900
caso P17 "Referencia repetida (respuesta 409)" "valor_referencia=$(agent-browser get value '#campo-referencia' | tail -1); error=$(texto '#campo-referencia-error'); titulo_conservado=$(agent-browser get value '#campo-titulo' | tail -1)"
ab fill "#campo-referencia" "MEMO-2026-090"; boton "Registrar documento"; esperar "Registré"; ab wait 500
caso P18 "Crear documento válido" "aviso=$(texto .avisos__texto); url=$(agent-browser get url | tail -1); h1=$(texto h1); adjunto=$(texto .detalle__adjunto)"
captura escritorio-creado
ab reload; esperar "Última modificación"; ir "/"; esperar "19 documentos"
caso P19 "Persistencia tras recargar" "resumen=$(texto .resumen); primera=$(texto '.lista__titulo a')"
ir "/documentos/19/editar"; esperar "Guardar cambios"
caso P20 "Formulario de edición precargado" "titulo=$(agent-browser get value '#campo-titulo' | tail -1); tipo=$(agent-browser get value '#campo-tipoId' | tail -1); fecha=$(agent-browser get value '#campo-fecha' | tail -1)"
ab fill "#campo-titulo" "Compra de materiales de aseo de diciembre"; boton "Guardar cambios"; esperar "Guardé"; ab wait 400
caso P21 "Guardar cambios" "aviso=$(texto .avisos__texto); h1=$(texto h1)"
ir "/"; esperar "19 documentos"
js "document.querySelector('.lista__acciones button').focus(); 1" >/dev/null; ab press Enter; ab wait 400
caso P22 "Abrir confirmación con el teclado" "abierto=$(js "document.querySelector('dialog').open"); foco=$(js "document.activeElement.textContent.trim()"); titulo=$(texto .dialogo__titulo)"
captura escritorio-confirmacion
ab press Escape; ab wait 300
caso P23 "Cancelar con Escape" "abierto=$(js "document.querySelector('dialog').open"); foco_vuelve_a=$(js "document.activeElement.getAttribute('aria-label')"); resumen=$(texto .resumen)"
ab press Enter; ab wait 300; boton "Sí, eliminar"; esperar "Eliminé"; ab wait 900
caso P24 "Confirmar eliminación" "aviso=$(texto .avisos__texto); resumen=$(texto .resumen); foco=$(js "document.activeElement.className")"

echo "== Errores de la API"
js "document.querySelector('.simulador').open = true; 1" >/dev/null
modo error; ab select "#filtro-tipo" "memo"; ab wait 1500
caso P25 "API responde 500" "titulo=$(texto .mensaje-estado__titulo); detalle=$(texto .mensaje-estado__detalle); rol=$(js "document.querySelector('.mensaje-estado').getAttribute('role')")"
captura escritorio-error-servidor
modo normal; boton "Reintentar"; ab wait 1500
caso P26 "Reintentar con la API normal" "resumen=$(texto .resumen)"
ir "/documentos/nuevo"; esperar "Registrar documento"
ab fill "#campo-titulo" "Documento sin conexión"; ab select "#campo-tipoId" "oficio"; fecha 11122026; ab fill "#campo-referencia" "OF-2026-099"; ab fill "#campo-descripcion" "Prueba de guardado sin conexión."
modo sin-conexion; boton "Registrar documento"; ab wait 1500
caso P27 "Guardar sin conexión" "alerta=$(texto .alerta-general); titulo_conservado=$(agent-browser get value '#campo-titulo' | tail -1); url=$(agent-browser get url | tail -1)"
captura escritorio-sin-conexion
modo lento; js "document.querySelector('.encabezado__enlace').click(); 1" >/dev/null; ab wait 1000
caso P28 "Red lenta: estado de carga" "estado=$(texto '.mensaje-estado__titulo'); rol=$(js "document.querySelector('.mensaje-estado').getAttribute('role')")"
captura escritorio-cargando
modo normal; ab wait 3000
ir "/documentos/999"; esperar "Documento no encontrado"
caso P29 "Documento que no existe (404)" "h1=$(texto h1); mensaje=$(texto .mensaje-estado__titulo)"
ir "/ruta/que/no/existe"; esperar "Página no encontrada"
caso P30 "Ruta que no existe" "h1=$(texto h1); pestana=$(agent-browser get title | tail -1)"

echo "== Seguridad"
js "(() => { const clave = 'gestor-documental:datos:v1'; const d = JSON.parse(localStorage.getItem(clave)); d.documentos.push({ id: 500, titulo: '<img src=x onerror=\"window.__xss=1\">', tipoId: 'memo', fecha: '2026-12-12', referencia: 'XSS-1', descripcion: '<script>window.__xss=2</script><b>negrita</b>', adjunto: null, claveSecreta: 'no debe mostrarse' }); localStorage.setItem(clave, JSON.stringify(d)); return 1 })()" >/dev/null
ir "/"; esperar "19 documentos"; ab wait 300
caso P31 "API entrega HTML malicioso en un título" "titulo_como_texto=$(texto '.lista__titulo a'); imagenes_creadas=$(js "document.querySelectorAll('main img, main b, main script').length"); xss=$(js "String(window.__xss)")"
captura escritorio-xss-escapado
ir "/documentos/500" 900
caso P32 "Detalle del mismo documento" "descripcion=$(texto .detalle__descripcion); xss=$(js "String(window.__xss)"); campo_extra_visible=$(js "document.body.textContent.includes('no debe mostrarse')")"
caso P33 "CSP bloquea un script en línea" "ejecutado=$(js "(() => { const s = document.createElement('script'); s.textContent = 'window.__enLinea = 1'; document.body.append(s); return String(window.__enLinea) })()")"
caso P34 "CSP bloquea una conexión a otro origen" "resultado=$(js "fetch('https://example.com/').then(() => 'conectó', () => 'bloqueada')")"
js "localStorage.setItem('gestor-documental:datos:v1', '{dañado'); 1" >/dev/null; ir "/" 1500
caso P35 "Datos locales dañados" "resumen=$(texto .resumen)"

echo "== Accesibilidad"
js "localStorage.clear(); 1" >/dev/null; ir "/"; ab reload; esperar "18 documentos"; ab wait 300
ORDEN=""
for paso in 1 2 3 4 5 6 7 8 9 10 11 12 13; do ab press Tab; ORDEN="$ORDEN > $(js "(document.activeElement.getAttribute('aria-label') || document.activeElement.labels?.[0]?.textContent || document.activeElement.textContent).trim().slice(0, 28)" | tr -d '"')"; done
caso P36 "Orden del tabulador (13 pasos)" "$ORDEN"
ab reload; esperar "18 documentos"; ab wait 300; ab press Tab
captura escritorio-saltar-contenido
ab press Enter
caso P37 "Enlace «Saltar al contenido»" "foco=$(js "document.activeElement.id")"
ab press Tab; ab press Tab
captura escritorio-foco-visible
caso P38 "Foco visible" "elemento=$(js "document.activeElement.labels?.[0]?.textContent || document.activeElement.textContent.trim()"); contorno=$(js "getComputedStyle(document.activeElement).outlineWidth + ' ' + getComputedStyle(document.activeElement).outlineStyle")"
caso P39 "Estructura semántica" "header=$(js "document.querySelectorAll('header').length") nav=$(js "document.querySelectorAll('nav').length") main=$(js "document.querySelectorAll('main').length") footer=$(js "document.querySelectorAll('footer').length") h1=$(js "document.querySelectorAll('h1').length") lang=$(js "document.documentElement.lang")"
caso P40 "Controles sin nombre accesible" "listado=$(js "[...document.querySelectorAll('input,select,textarea,button,a')].filter(e => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent.trim())).length")"
boton "Modo noche"; ab wait 300
caso P41 "Activar modo noche" "tema=$(js "document.documentElement.dataset.tema"); presionado=$(js "document.querySelector('.boton-tema').getAttribute('aria-pressed')"); fondo=$(js "getComputedStyle(document.body).backgroundColor")"
captura escritorio-modo-noche
ab reload; esperar "18 documentos"
caso P42 "El modo noche se conserva al recargar" "tema=$(js "document.documentElement.dataset.tema")"
ir "/documentos/nuevo"; esperar "Registrar documento"; captura escritorio-formulario-noche
caso P43 "Controles sin nombre accesible (formulario)" "formulario=$(js "[...document.querySelectorAll('input,select,textarea,button,a')].filter(e => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent.trim())).length"); obligatorios=$(js "document.querySelectorAll('[required]').length"); con_ayuda=$(js "document.querySelectorAll('[aria-describedby]').length")"
boton "Modo noche"

echo "== Diseño adaptable"
for medida in "movil 390 844" "tableta 768 1024" "escritorio 1280 800" "reflujo 320 640"; do
  set -- $medida
  ab set viewport "$2" "$3"
  ir "/"; esperar "18 documentos"; ab wait 300
  DESBORDE="listado=$(js "document.documentElement.scrollWidth")"
  [ "$1" != "escritorio" ] && captura "$1-listado"
  ALTO="$(js "Math.min(...[...document.querySelectorAll('main .boton, main input, main select')].map(e => Math.round(e.getBoundingClientRect().height)).filter(Boolean))")"
  ir "/documentos/2"; esperar "Última modificación"; ab wait 300
  DESBORDE="$DESBORDE detalle=$(js "document.documentElement.scrollWidth")"
  [ "$1" != "escritorio" ] && captura "$1-detalle"
  ir "/documentos/2/editar"; esperar "Guardar cambios"; ab wait 300
  DESBORDE="$DESBORDE formulario=$(js "document.documentElement.scrollWidth")"
  [ "$1" != "escritorio" ] && captura "$1-formulario"
  caso "P44-$1" "Ancho $2 px: ancho del documento por pantalla" "$DESBORDE; alto_minimo_de_controles_en_listado=${ALTO}px; presentacion_de_filas=$(js "getComputedStyle(document.querySelector('.formulario__fila')).gridTemplateColumns.split(' ').length") columnas en el formulario"
done
ab set viewport 390 844; ir "/"; esperar "18 documentos"
caso P45 "Móvil: la tabla pasa a tarjetas" "display_de_fila=$(js "getComputedStyle(document.querySelector('.lista__fila')).display"); encabezado_de_tabla_visible=$(js "document.querySelector('.lista__tabla thead').getBoundingClientRect().width > 1")"

echo "== Consola"
agent-browser errors 2>&1 | tail -5
agent-browser close >/dev/null 2>&1
