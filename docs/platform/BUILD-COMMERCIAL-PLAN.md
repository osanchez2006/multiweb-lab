# Build Toolkit — primer candidato comercial (06/12/2026)

## Decisión y evidencia
Priorizar Build por madurez técnica y evaluación interna previa de 80/100. Versión a evaluar: commit 2a4e8db7fb902ab0d1af046bd4e84a34481484a0, https://faca01a9-multiweb-lab.oscarsnzz2006-0ed.workers.dev/. La PR #1 registra su despliegue; CI 47685787907 correcto y 64/64 Chromium públicos en 47688411093. No hay datos de adquisición, recurrencia, usuarios externos o ingresos. main no se cambia.

## Competencia actual (consulta web 06/12/2026)
Las funcionalidades siguientes están descritas en páginas de los propios productos; no se han reproducido sus flujos completos ni medido rankings orgánicos por país.

| Competidor | Oferta observada | Implicación |
| --- | --- | --- |
| [BuildGuiders](https://www.buildguiders.com/) | Materiales y consumibles en listas por trabajo | No competir solo por mostrar el material principal; documentar qué incluye y excluye cada estimación. |
| [gottrix](https://gottrix.app/en/diy-material-planner) | Varias habitaciones, merma, embalajes, lista y coste | El enfoque multiestancia no es exclusivo. |
| [RenoSheets](https://www.renosheets.com/) | Listas de compra, consumibles y planificador de estado | Comparar facilidad de editar y seguir compras, no atribuir exclusividad sin probar. |
| [Measure & Make](https://measureandmaketools.com/) | Directorio amplio de herramientas DIY con cobertura de paquetes | No intentar ganar solo por número de calculadoras. |
| [Solasu](https://solasu.pages.dev/en/home-diy-studio/) | Proyecto de varias estancias, presupuestos y lista | La experiencia conectada tiene competencia directa. |

Hipótesis de posicionamiento: organizar la reforma no estructural desde estimaciones editables, paquetes y precios reales introducidos por el usuario hasta compras parciales pendientes, con guardado local, copia JSON y CSV. No afirmar que es la única o la mejor herramienta. Probar si es más fácil completar el ejercicio de VALIDATION-PACK.md y volver otro día, comparando con la alternativa habitual del participante.

## Marca y dominio
Conservar Build Toolkit como nombre interno hasta aprobación. Candidatos para comprobar: buildmaterialkit.com (preferencia inicial: claro, 16 letras antes de .com), roommaterialkit.com (más enfocado a estancias), materialprojectkit.com (amplio, más largo), renovationmaterialkit.com (descriptivo, largo). No declarar disponibilidad por ausencia de resultados de Google. RDAP del registro .com permite comprobar si existe un objeto de registro; un 404 no garantiza registrabilidad, precio ni ausencia de derechos de terceros. Verificar en Registrar antes de pagar, y revisar coincidencias en TMview/EUIPO, WIPO y mercados relevantes. Fuente: https://developers.cloudflare.com/registrar/get-started/register-domain/. Tarifa de extensión y renovación según https://pricing.registrar.cloudflare.com/?q=com; confirmar total real con impuestos y moneda. No comprar.

## Cierre previo a publicar
1. Ensayo local de compilación con datos ficticios reservados .test; revisar rutas, canonicals, sitemap, noindex de proyectos/404, contacto y ads.txt; no publicar ni subir el HTML de producción simulado. Verificar que todas las variables ausentes o incompletas mantienen preview o rechazan el build.
2. Validación con 10 participantes reales; al menos ocho completan la tarea sin ayuda y no hay errores críticos de pérdida de datos o cálculo. Revisar versión fija. No condicionar el resultado a opiniones positivas.
3. Elegir dominio y revisar identidad legal. El titular debe aprobar datos de contacto y requisitos de información del art. 10 LSSI (https://www.boe.es/eli/es/l/2002/07/11/34/) y privacidad RGPD, incluido tratamiento de peticiones, correo de contacto, almacenamiento local, destinatarios, base y conservación que realmente correspondan. No poner DNI, domicilio, correo privado ni datos personales en GitHub. Revisar con profesional si necesario. El texto existente de Privacy y Terms no constituye certificación legal.
4. Elegir Worker comercial dedicado y versión exacta, separada del Worker heredado. No fusionar ramas sobre main. La exigencia actual WORKERS_CI_BRANCH=main deberá satisfacerse en un pipeline de producción explícitamente autorizado del producto (no cambiando la rama de producción del Worker heredado). Configurar dominio en zona y Worker según https://developers.cloudflare.com/workers/configuration/routing/custom-domains/. Revisar no exposición de build indexable en hosts preview; preservar rollback y copias JSON.
5. Lanzamiento inicial sin anuncios. Aprobar origen único, HTTPS, titular, contacto, revisión de contenido; establecer SITE_INDEXABLE=true solo en publicación comercial autorizada. Mantener ADSENSE_ENABLED=false y ADSENSE_VERIFY_SELLER=false. Validar HTML y cabeceras reales, 404, sitemap y noindex de proyectos. No distribuir artefactos simulados.
6. Verificar propiedad de dominio en Search Console y enviar sitemap; inspeccionar páginas prioritarias. Fuente: https://developers.google.com/search/docs/monitor-debug/search-console-start. Indexación no garantizada. Registrar semanalmente impresiones, clics, consultas y errores; no generar páginas masivas ni backlinks artificiales.
7. Tras aprobación de propietario, revisión de AdSense y CMP, evaluar ubicaciones. No habilitar por el mero hecho de disponer de un ID. Privacy necesita actualizarse antes de publicidad. Revisar requisitos y política vigentes de Google. Las métricas de ingresos serán reales, no inferidas de pujas.

## Plan de adquisición inicial
Mantener ocho calculadoras existentes y las guías útiles. Priorizar paint, flooring y tile como rutas de entrada al proyecto; hipótesis de consultas: paint calculator with waste, flooring boxes calculator, tile boxes calculator, room renovation shopping list. No son volúmenes o dificultades medidos. Usar consultas reales de Search Console después de indexación para decidir cambios. Proponer la prueba a personas que preparan una reforma, sin spam ni petición de clics publicitarios.

Días 0–7 tras publicación: estado de indexación, canónicas, errores, sitemap y rendimiento. Días 8–30: consultas y páginas con impresiones, CTR, incidencias y feedback; corregir problemas reales. Día 30: evaluar señales, no imponer un plazo de rentabilidad. Mantener Work y Cargo en preview y no ampliar cartera por inercia.

## Pendientes que requieren titular
Disponibilidad y compra del dominio, aprobación de marca, datos públicos y revisión legal, participantes reales, acceso a configuración comercial del Worker y cuentas Google. No publicar anuncios ni indexar por esta fase. El coste contratado en esta intervención es cero.

## Resultados del ensayo y RDAP

[Ejecución 47689132179](https://github.com/osanchez2006/multiweb-lab/actions/runs/47689132179), 06/12/2026: ambos trabajos correctos. Preview, producción simulada sin publicidad y verificación simulada mediante ads.txt superaron 13 rutas principales, proyectos y 404, contacto, robots, sitemap y ausencia de etiquetas publicitarias. El cuarto intento de producción sin titular fue rechazado como se esperaba. Datos .test e ID de ceros reservados al ensayo local; no se ha subido ni desplegado su salida.

RDAP de Verisign a las 19:04:26 UTC devolvió HTTP 404 para buildmaterialkit.com, roommaterialkit.com, materialprojectkit.com y renovationmaterialkit.com. Es ausencia de objeto de registro en ese momento, no disponibilidad definitiva. Tarifa oficial .com de Cloudflare consultada: 11,17 USD registro y renovación, antes de impuestos y conversión. Preferencia provisional buildmaterialkit.com. No se ha comprobado exhaustivamente la disponibilidad de marca; consultar TMview (https://www.euipo.europa.eu/en/trade-marks/before-applying/availability) y base WIPO (https://www.wipo.int/en/web/global-brand-database/index), además de registros nacionales pertinentes. No comprar hasta decisión del titular.

Material para participantes: [BUILD-USER-TASK.md](BUILD-USER-TASK.md). No se han obtenido resultados de personas reales. Mantener el candidato comercial bloqueado hasta revisar identidad, contacto, obligaciones legales y autorización de lanzamiento.
