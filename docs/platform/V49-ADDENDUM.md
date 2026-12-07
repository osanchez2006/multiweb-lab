# Anexo para la siguiente versión del documento empresarial Multiweb

Fase del 4 al 5 de diciembre de 2026. El documento maestro V49 y sus CSV de investigación no estaban disponibles para esta entrega. El contexto proporcionado identifica 45.551 palabras clave, 35 CSV consolidados, 56 consultas auditadas y 15 familias. Las valoraciones estratégicas de partida son Build 80/100, Work 78/100 y Cargo 76/100. Registra estas cifras como contexto recibido. El estado técnico se añade como evidencia por rama y commit, sin sustituir el histórico del maestro.

## Fichas de la fase

| Producto | Objetivo | Rama | Evidencia previa o destino de entrega |
| --- | --- | --- | --- |
| Build Toolkit | V4 con evolución del flujo de proyectos y compra | `develop/build-toolkit` | [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1) · [preview V4](https://8dc5e362-multiweb-lab.oscarsnzz2006-0ed.workers.dev/) · [preview histórica V3.1](https://ef392095-multiweb-lab.oscarsnzz2006-0ed.workers.dev/) |
| Work Toolkit | V1 para vincular rotaciones, turnos y horas reales | `develop/work-toolkit` | Registrar commit, pruebas, PR y URL propia cuando se comprueben |
| Cargo Toolkit | V1 para combinar embalaje, peso facturable y tarifas propias | `develop/cargo-toolkit` | Registrar commit, pruebas, PR y URL propia cuando se comprueben |
| Multiweb | Plantilla, auditoría de artefactos, registro y procedimiento de lanzamiento | `develop/multiweb-platform` | [PR #2](https://github.com/osanchez2006/multiweb-lab/pull/2) · [Base técnica y automatización](../../platform/README.md) |

Actualiza el [registro de evidencias](../../platform/registry.json) desde el informe de las ramas. Para cada piloto, añade funciones entregadas, faltantes, errores corregidos, resultado por ejecución, rendimientos de laboratorio con su método, limitaciones, estado de Cloudflare y bloqueos comerciales. Mantén identificados el commit local, el commit publicado y el resultado servido si difieren.

### Build Toolkit V4

El commit funcional `8ea4383d6eb2e5def62e25118ea06747c835a31c` reúne cantidades compradas parciales, costes pendientes, agrupación por cotizaciones compatibles y duplicación de habitaciones. El último commit documental verificado en la fase es `d49c11699e9fa87f294999f38944886b303cf050`. La PR sigue abierta. [Cambios y verificación](https://github.com/osanchez2006/multiweb-lab/pull/1)

Las pruebas pasaron en 44 casos unitarios y 64 Chromium, con compilación de 15 páginas, cero vulnerabilidades en npm audit y 42 activos en Wrangler dry-run. La preview pública de la rama respondió HTTP 200 con `noindex` en 14 rutas y devolvió 404 en `ads.txt`. Se comprobaron también portada, proyectos y guía en la URL fija. Dos pruebas Chromium adicionales sobre la preview cubrieron las compras parciales y el alcance de publicación. Una comprobación independiente confirmó un proyecto con 50 habitaciones, 120 estimaciones, 100 artículos manuales y 220 líneas a 320 px. En el laboratorio de la preview pública, el LCP fue de 548 ms en portada y proyectos y 656–704 ms en herramientas, con CLS máximo 0,00023. El perfil utilizó 1,6 Mbps de bajada, 150 ms y CPU ×4. [Cloudflare Workers Builds](https://github.com/osanchez2006/multiweb-lab/runs/145421842130)

La auditoría competitiva de Build observó las cuatro páginas de referencia en Chromium a 390 px, todas con respuesta HTTP 200 y contenido ajustado al ancho del dispositivo. Aparecieron controles para compartir resultados en Inch Calculator y Omni Calculator y un control de exportación PDF en BuildPlot. En Calculator.net, el caso de 12 × 10 pies, pieza de 12 × 12 pulgadas, junta de 0,125 pulgadas y caja de diez devolvió 118 piezas y 12 cajas. Build estima por superficie, merma y formato comercial, por lo que corresponde revisar los supuestos cuando la junta determine el conteo. [Auditoría V4](https://github.com/osanchez2006/multiweb-lab/blob/d49c11699e9fa87f294999f38944886b303cf050/docs/V4-AUDIT.md) · [Inch Calculator](https://www.inchcalculator.com/paint-calculator/) · [Omni Calculator](https://www.omnicalculator.com/construction/flooring) · [Calculator.net](https://www.calculator.net/tile-calculator.html) · [BuildPlot](https://buildplot.tools/pavers/layout-planner)

### Work Toolkit V1

El planificador conecta el calendario rotativo con el registro de horas reales y las diferencias frente al plan. Admite patrones 4 on/4 off y personalizados, jornadas nocturnas, descansos, resúmenes y una estimación de paga con umbral definido por el usuario. Trabaja en minutos y distingue entre reloj local y tiempo transcurrido en cambios de hora. El navegador conserva un espacio de trabajo que se puede exportar a CSV, ICS o JSON e imprimir.

El recorrido está pensado para una persona y un registro real por fecha. Quedan fuera los perfiles múltiples, la detección de solapamientos, los fichajes, la sincronización y las reglas de jornada o paga por jurisdicción. Toggl, Clockify, Hourdesk y AnyCalendar ya cubren varios pasos. La hipótesis de producto es que pasar de una rotación personal al registro real con los datos ya precargados reduzca trabajo. [Fórmulas, límites y competencia de Work](https://github.com/osanchez2006/multiweb-lab/blob/develop/work-toolkit/docs/WORK-TOOLKIT.md)

### Cargo Toolkit V1

El planificador reúne cajas con unidades mixtas, volumen, peso real y facturable, comparación de dos tarifas introducidas por el usuario y ocupación geométrica de un palé para una referencia. Admite transferencia desde una calculadora, edición y duplicación por SKU, hasta 100 líneas y archivos CSV y JSON. Trabaja con reglas configurables de divisor, redondeo y cálculo por caja o envío.

El modelo de palé compara dos cuadrículas uniformes con giro de 0° y 90°. Los patrones mixtos, la optimización de contenedores, las tarifas en directo y la clasificación normativa quedan fuera del piloto. Freightos, PackMetric y CargoFormula ya resuelven varias de estas tareas. Queda por comprobar si la combinación de edición por SKU, perfiles de facturación y exportación en una pantalla ahorra pasos en envíos pequeños. [Fórmulas, límites y competencia de Cargo](https://github.com/osanchez2006/multiweb-lab/blob/7103f35200945f3af258b36161d01f4aa51ce7b3/README.md)

### Plantilla Multiweb

El generador produce aplicaciones separadas con Astro y TypeScript. Incluye una calculadora funcional, identidad configurable, almacenamiento local, copia JSON validada, CSV, impresión, auditoría de artefactos y un flujo de GitHub Actions que se instala en cada una de las aplicaciones generadas. También se entregan el registro de productos y el seguimiento económico local. [Guía de la plantilla](../../platform/README.md)

La comprobación del 5 de diciembre reconstruyó una aplicación de ejemplo con Node 24 y `npm ci`. Pasaron 6 pruebas del generador y el registro, 9 pruebas unitarias de la aplicación y 6 pruebas Chromium con escritorio y móvil. Astro revisó 19 archivos sin diagnósticos, el auditor validó 5 páginas y el dry-run de Wrangler leyó 12 archivos. npm audit comunicó cero vulnerabilidades. Se reforzó la detección de fórmulas CSV con prefijos Unicode y se corrigió el conflicto de bloqueo del servidor que usan las pruebas de navegador.

La simulación local rechazó una compilación comercial en desarrollo. En la simulación de `main`, el auditor validó canónicas, breadcrumbs, sitemap y un `ads.txt` de prueba. Tras recompilar en modo preview comprobó que `ads.txt` y el sitemap habían desaparecido y que las páginas volvían a tener `noindex`. El check automático de Workers Builds de la raíz heredada terminó con error sobre la rama de plataforma. Esta rama aloja el generador y sus guías, y el producto generado tiene su propio Worker. [Decisión técnica](ARCHITECTURE.md) · [Check de Workers Builds](https://github.com/osanchez2006/multiweb-lab/runs/145430861485)

## Estados del informe

1. **Código implementado.** Rama y commit exactos, con capacidades y cambios revisables.
2. **Funcionalidad comprobada.** Casos manuales o automatizados, cantidades de pruebas, alcance, fecha y resultado de compilación o auditoría.
3. **Despliegue verificado.** Enlace público fijo, commit correspondiente, resultado HTTP y comprobación de noindex y ausencia de publicidad en preview.
4. **Validación con usuarios.** Fecha, número real, objetivo, tasa sin ayuda y hallazgos. Pendiente hasta realizar las sesiones. [Protocolo](USER-TESTING.md)
5. **Monetización.** Dominio, titular, Search Console, privacidad, CMP, revisión AdSense y autorizaciones. Su activación comercial requiere completar las comprobaciones y registrar el lanzamiento. [Procedimiento](LAUNCH.md)
6. **Rentabilidad.** Periodos observados con fuentes y cálculo de beneficio. El objetivo inicial continúa siendo 2.000 € mensuales antes de impuestos y 10 webs. [Seguimiento mensual](ECONOMICS.md)

## Decisiones y dependencias

- El aislamiento de cada raíz, Worker y origen sigue vigente. La plantilla se versiona por separado y no implica cambios en la infraestructura de producción. [Decisión técnica](ARCHITECTURE.md)
- Comparar cada piloto con herramientas de su propio mercado y usar la evidencia para decidir qué mejoras merecen mantenimiento. Conservar los volúmenes o pujas proporcionados como investigación previa hasta verificar su alcance y fecha.
- Priorizar pruebas con usuarios y posibles errores de resultados antes de plantear páginas nuevas. El Gantt ampliado de Work y la clasificación normativa de Cargo se evalúan como líneas separadas.
- La validación con usuarios sigue pendiente. Los protocolos fijan diez participantes por piloto y ocho tareas principales completadas correctamente sin ayuda como criterio inicial. Para avanzar a publicación comercial quedan por decidir dominio, identidad y contacto de cada producto y completar las revisiones de privacidad, indexación y monetización. La rentabilidad queda pendiente de medición. [Pruebas con usuarios](USER-TESTING.md) · [Preparación comercial](LAUNCH.md)


## Actualización acumulativa — 6 de diciembre de 2026

No reemplaza las observaciones históricas anteriores. Los commits locales b8aed7d (Work) y d07a8bf (plataforma) ya son consultables en GitHub. Las ramas contienen los avances previos de ChatGPT y Codex.

| Entrega | SHA remoto | Evidencia |
| --- | --- | --- |
| Build V4 | `a745ffc13323d254b913b1da733fca9e402e2a9d` | [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47527062540), [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1), preview histórica V4. |
| Work V1 estabilizada | `e2d8dea7cd5abb2f3d175172e244d9d16a75b8b7` | [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47677408806), [PR #4](https://github.com/osanchez2006/multiweb-lab/pull/4), controles comerciales explícitos y recuperación de datos ilegibles. |
| Cargo V1.1 | `2de8854ad662cf1a8019e216ee77677ede4a1817` | [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47676847193), [PR #3](https://github.com/osanchez2006/multiweb-lab/pull/3), múltiples envíos y Web Locks. |
| Plataforma integrada | `ca8cb941ab79a1e5fc99884bb8147e53b86f7c4f` | [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47676286006), recuperadas correcciones locales. |
| Ensayo de tres raíces | `425cc289bddcf8b1b35d22c7e033101bedb6e5bf` | [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47676792758), filtros y ensayo de rollback. Usaba Cargo e061c85 y Work ebd9771, no sus revisiones posteriores. |

Work: [preview histórica de ebd9771](https://multiweb-work-toolkit-preview-ebd9771.oscarsnzz2006-0ed.workers.dev/), con los resultados HTTPS reportados en PR #4. No confundirla con la revisión de Work publicada después. Cargo: el código V1.1 y los checks CI están comprobados; no consta aún una URL pública verificada.

Los checks de Cloudflare Workers Builds del Worker heredado `multiweb-lab` terminaron en error en ramas de Cargo, Work, plataforma y ensayo; el CI propio de cada rama terminó correctamente. No se debe interpretar el dry-run como despliegue. Revisar la asociación del repositorio y las ramas con cada Worker y usar un Worker separado por producto. La vista pública aislada de Work comunicada por Codex es independiente del check heredado.

Los dominios, validación con usuarios, indexación comercial, monetización y rentabilidad observada continúan pendientes. El registro distingue el SHA remoto de la preview histórica. La automatización de comprobación HTTP solo accede a las URLs ya registradas; no modifica ni publica contenido.


## Cierre de previews y preparación comercial — 06/12/2026

Cargo tiene un Worker aislado confirmado en el panel. [Primera auditoría](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680278865): HTTP correcto en 31 rutas; 30/32 Chromium de Cargo, dos errores ENOENT de dist/_headers en modo remoto. El commit 26ba31f91c70df59b1161aa5c3b33e4a5f7f3fdf corrige la prueba para usar la cabecera real. [CI local](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680772100) y [auditoría HTTPS corregida](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680817745) terminaron correctamente: 32/32 Chromium. El código funcional desplegado no se modificó por este arreglo de test. SHA exacto de artefacto pendiente de confirmación.

Build da903fd18dc9240421706df4c9ec9aeb5798ac51: guardas de indexación comercial, titular y contacto en build autorizado, cabecera noindex en preview. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680959026) correcto, 64 Chromium y npm audit sin vulnerabilidades conocidas. Check Workers Builds correcto; falta identificar y verificar la nueva URL fija. Work estabilizado conserva e2d8dea; su preview histórica es ebd9771.

Se añaden [paquete de validación](VALIDATION-PACK.md) y [preparación comercial](COMMERCIAL-PREPARATION.md), con ejercicios, respuestas, coste estándar .com y límites de disponibilidad, sin datos de usuarios ni gastos contratados. main intacta. Publicidad e indexación comercial desactivadas.


## Continuidad de las verificaciones públicas

El 06/12/2026 se corrigieron los tests de Build que exigían localhost incluso en modo remoto (2a4e8db). [Ejecución](https://github.com/osanchez2006/multiweb-lab/actions/runs/47685831820): 64/64 Build histórico y 10/10 Work histórico; Cargo ya superó 32/32. Total 106 ejecuciones de pruebas de navegador sobre tres previews, no participantes externos. La nueva preview de Build está identificada por Cloudflare en PR #1 y se verifica ahora. Paquete Work e2d8dea generado y disponible, no desplegado. El titular desactivó builds generales de preview del Worker heredado después de que la configuración por rama no impidiera los checks fallidos. No se modifica la rama principal ni se activa indexación/publicidad.


## Primera candidata comercial — Build Toolkit

[Plan comercial](BUILD-COMMERCIAL-PLAN.md) y [tarea para participantes](BUILD-USER-TASK.md), 06/12/2026. Competidores directos ya anuncian listas y proyectos multiestancia; diferenciación de compras parciales y flujo completo es hipótesis a validar. [CI de ensayo comercial](https://github.com/osanchez2006/multiweb-lab/actions/runs/47689132179): preview, producción sin anuncios y ads.txt de prueba correctos; rechazo de titular ausente correcto. RDAP 404 en cuatro candidatos .com (preferencia provisional buildmaterialkit.com), precio estándar Cloudflare 11,17 USD registro/renovación; disponibilidad y derechos de marca no confirmados. No compra, no despliegue, no publicidad. Build último preview 2a4e8db verificado; Work paquete estabilizado sin publicar y Cargo SHA servido pendiente. main intacta.


## Estrategia de cartera y cuarto piloto — 06/12/2026

El titular decide aplazar compras hasta preparar la cartera. [PORTFOLIO-PLAN.md](PORTFOLIO-PLAN.md) conserva los criterios, investigación y limitaciones. Se procesa CSV íntegro: 45.551 keywords, 45.891 registros. Se inicia Data Toolkit V0.1 en d995564e5a199f152ffd49261d7fe229818472a7, PR #5, con conciliación CSV por clave, duplicados, importación local y reporte JSON. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47695811174): 14 unitarias, 6 Chromium, 5 páginas auditadas, check/build/audit/dry-run correctos. No se afirma que cubra Excel nativo ni que sea competitivo o listo para lanzar. Límite 5.000 filas/500.000 caracteres/100 columnas; la base completa no cabe en una entrada. No compra, no despliegue público del cuarto piloto, no publicidad ni cambios en main.


## Continuidad Data Toolkit — 06/12/2026

Se amplía el cuarto piloto hasta V0.4 (28ecf25f0cf7abeba01a69e9834194d704f1fedf, PR #5). CSV de hasta 100.000 filas sujeto a límites de celdas/caracteres, worker cancelable, perfiles, limpieza explícita, importación local XLSX limitada con selección de hoja, comparaciones mixtas, resúmenes/tablas y CSV de diferencias. [Pruebas](https://github.com/osanchez2006/multiweb-lab/actions/runs/47698111734): 27 unitarias, 18 Chromium, 5 páginas auditadas, tipos, build, audit y dry-run correctos. [Paquete noindex](https://github.com/osanchez2006/multiweb-lab/actions/runs/47698111734/artifacts/16007474190) generado, no publicado. Ver PORTFOLIO-PLAN.md y VALIDATION-PACK.md para controles, límites y nueva tarea de evaluación. No se afirma que el producto esté comercialmente listo ni que sus límites cubran toda clase de archivos reales. No se han comprado dominios ni modificado main.


## Data V0.5–V0.6: compatibilidad, guía y paquete — 06/12/2026

Se publica cccab11cb2fc4a28c25f1650d3a40a59f80cf14b (PR #5) con integridad CRC, rechazo de merged cells/relaciones externas, selección de hoja coherente, pruebas con dos productores XLSX independientes y prueba de 10.000 registros bajo CPU ×4. V0.6 añade guía, privacidad, release-info.json, configuración de preview aislada y verificación HTTP remota preparada. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47700577079): 29 unitarias, 30 Chromium, seis HTML, tipos/build/audit/dry-run correctos. [Paquete](https://github.com/osanchez2006/multiweb-lab/actions/runs/47700577079/artifacts/16008664794) no desplegado. Resultados de laboratorio detallados en PORTFOLIO-PLAN.md. No se han probado libros guardados en Microsoft Excel o LibreOffice ni dispositivos físicos; no hay revisión visual manual pública ni usuarios externos. No se dispone de conector Cloudflare para publicar. No se ha modificado main ni contratado dominios/servicios ni activado anuncios.


## Ronda de avance amplio — 06/12/2026

Se acuerda división del trabajo: ChatGPT realiza investigación, código, CI, auditorías y documentación que pueda ejecutar; Codex toma despliegues autenticados y verificaciones de su entorno; titular solo interviene cuando sea imprescindible. Se crean Label Print Kit V0.3 (01aa104110808088e54f668f6980ea130b2fca86, PR #6) y Cut Toolkit V0.1 (0c6491409701ec9df015200e3016d04205c31dbb, PR #7). [Label CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47704044994): 18 unitarias, 20 Chromium, 7 HTML, 6 decodificaciones independientes, 2 PDF de prueba. [Cut CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47704667970): 17 unitarias, 10 Chromium, 6 HTML, 40 casos pequeños contra enumeración independiente. Ambas compilaciones, npm audit sin vulnerabilidades reportadas y dry-run correctos; paquetes noindex generados, no publicados. Ver PORTFOLIO-PLAN.md para competencia, hipótesis, límites y correcciones. Sin dominio, publicidad, merge de main o evidencia de usuarios/ingresos. Registro y auditoría se amplían para seis pilotos.


## Ensayo conjunto y nueva auditoría — 06/12/2026

[Commit de ensayo](https://github.com/osanchez2006/multiweb-lab/commit/fc31521b854264a902fcb4e38afe46774e54faa3), rama review/multiweb-layout-six. Se han montado las seis raíces Git exactas de Build 2a4e8db, Cargo 26ba31f, Work e2d8dea, Data cccab11, Label 01aa104 y Cut 0c64914, con selector de alcance y dependencias de test específicas. [Ejecución 47705176144](https://github.com/osanchez2006/multiweb-lab/actions/runs/47705176144): ocho trabajos correctos (selector, scaffold y seis apps). Aplicaciones: Build 48 unitarias/64 Chromium; Cargo 50/32; Work 38/12; Data 29/30; Label 18/20; Cut 17/10. Total 200 unitarias y 168 Chromium, 368 ejecuciones de pruebas sobre builds de laboratorio de las seis raíces; no sumar como usuarios o pruebas públicas. Selector 6 casos, scaffold y generador correctos. npm audit sin vulnerabilidades reportadas y dry-run correctos en seis apps. No migración ni despliegue. [HTTP público](https://github.com/osanchez2006/multiweb-lab/actions/runs/47705072713) correcto en las 31 rutas históricas y Cargo browser correcto; Data, Label y Cut omitidos por falta de URL. [Matriz de nuevos pilotos](https://github.com/osanchez2006/multiweb-lab/actions/runs/47705072807): plan correcto, browser omitido por ausencia de previews. [Plataforma](https://github.com/osanchez2006/multiweb-lab/actions/runs/47705072718) correcta. Los tres nuevos productos siguen pendientes de publicación y Work actualizado. Main preservada.


## Séptimo piloto y mejora de plantilla — 07/12/2026

Se conserva la verificación de seis previews de Codex en e2e0584: 47 rutas y 176 pruebas públicas acumuladas (80 nuevas reportadas), revisión visual de muestra; sin usuarios externos, dominios o ads. Se incorpora a la plantilla WasteEstimator el control de carga: botones y fichero deshabilitados en HTML hasta registrar eventos, mensaje de estado, prueba Playwright de JS retenido. No modifica las seis aplicaciones desplegadas.

Auto Toolkit V0.1 (866c6de, PR #8) adopta comparación de dos vehículos con supuestos comunes: coste nominal de propiedad neto de reventa, combustible, electricidad con pérdidas y mezcla doméstica/pública, PHEV por cuota de distancia eléctrica, mantenimiento por distancia, gastos fijos, costes iniciales e intereses/comisiones sin duplicar principal. Sensibilidad ±20% distancia y cruce de coste por kilometraje anual con otros supuestos constantes. Entradas métricas, EUR/USD/GBP sin conversión; precios de ejemplo ficticios, no datos de mercado ni recomendación. Fuentes/competencia consultada 07/12/2026: IEA https://www.iea.org/data-and-statistics/data-tools/total-cost-of-ownership-tool ; AFDC https://afdc.energy.gov/calc/ ; https://attractcars.com/costs ; https://chargemath.app/tools/ev-total-cost-of-ownership/ ; https://motoringcalcs.uk/vehicle-cost-calculators/ . La comparación y el punto de cruce ya existen en competidores; no afirmar ventaja exclusiva. Banco recuperado previamente: Automoción 2.567 términos, 321 >=5.000; fuel cost calculator 50.000/7,73 EUR puja superior; no son tráfico ni RPM. No se ha medido SERP localizada ni uso real. CI 47819663549 iniciado, resultado pendiente al registrar. No desplegado. Matriz de auditoría pública y rutas preparadas para Auto una vez registrada URL y SHA.

Resultado Auto V0.1: [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47819663549) correcta, 14 unitarias, 10 Chromium (5 escenarios en dos dispositivos), seis HTML, tipos/build/npm audit 0 vulnerabilidades reportadas/dry-run correctos. [Paquete](https://github.com/osanchez2006/multiweb-lab/actions/runs/47819663549/artifacts/16058518121) no desplegado, retención hasta 14/12/2026 12:25 UTC. Ejemplo ficticio 5 años, 15.000 km/año: 28.050 EUR combustible, 27.700 EUR eléctrico, diferencia 350 EUR. La plantilla inicialmente falló dos tests por selector de status ambiguo (dos regiones vivas); se corrige el selector específico, manteniendo aserción de rechazo de backup y prueba de carga lenta. Reejecución pendiente. No cambios en main ni previews existentes.


Cierre de plataforma 07/12: https://github.com/osanchez2006/multiweb-lab/actions/runs/47820206678 correcta (9 pruebas de plataforma, 9 unitarias de aplicación generada, 8 Chromium incluyendo carga lenta, 5 HTML). https://github.com/osanchez2006/multiweb-lab/actions/runs/47820206826 correcta en HTTP y Cargo; https://github.com/osanchez2006/multiweb-lab/actions/runs/47820206625 correcta en matriz y navegador de Data/Label/Cut. Auto omitida en auditoría remota por falta de URL. No se repiten ni suman estos resultados como nuevos usuarios o nueva evidencia comercial.


## Auto V0.2–V0.3 y Energy V0.1–V0.2.1 — 07/12/2026

Auto V0.2 6b2dbc4: nueva herramienta de viajes y recurrencia. Distancia ida/retorno, pasajeros, número de viajes/año, extras por viaje completo, comparación energía combustible/EV, pérdidas y mezcla de recarga. Convenciones métricas, US MPG y precio/galón US, UK MPG imperial y precio/litro. [NIST](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8): 1 mi=1,609344 km; US gal=3,785411784 L; gal imperial=4,54609 L. Competidores: https://bestroadtrip.com/tools/cost-calculator ; https://triptotem.com/ ; https://roadtripmath.com/fuel-cost-calculator ; https://sortmyroute.com/help/trip-costs/ . No ventaja exclusiva. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47823272044): 20 unitarias/14 Chromium, siete HTML, build/audit/dry-run correctos.

Auto V0.3 d877ad28c72282889e09724fba091841bd1a2eb1: comparador de propiedad también en las tres convenciones, coste por km/milla, mantenimiento por 100 km/millas, cruce y sensibilidad en unidad seleccionada. Cambiar unidad limpia valores afectados; no convierte moneda. JSON versión 2 conserva entrada original y escenario métrico normalizado. Prueba independiente de equivalencia US/UK con métrico. Ejemplo viaje 300 mi/30 US MPG/3,50 por galón=35 de combustible; UK 200 mi/40 MPG imperial/1,50 por litro=34,095675. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47824634075): 23 unitarias, 16 Chromium, 7 HTML, tipos/build/audit 0 vulnerabilidades reportadas/dry-run. [Paquete](https://github.com/osanchez2006/multiweb-lab/actions/runs/47824634075/artifacts/16060464479), retención siete días, no desplegado. Sin rutas reales, oferta financiera, precios actuales ni conversión de moneda. No se ha medido demanda SEO localizada ni validación externa.

Energy: familia energía de la cartera histórica (hipótesis no validada). Investigación competitiva 07/12: https://energy.org.uk/calculators/tariff-comparison ; https://calc.hod-group.com/en/energy-tariff-comparison/ ; https://www.xko.es/en/tools/ ; https://rightsums.com/tools/energy-tariff-comparison ; https://energy.com.info/calculators/appliance-energy-cost/ . Ya existen soluciones con periodos, standby y cuotas. Fuentes para potencia/energía y standby: https://www.energy.gov/cmei/femp/measuring-standby-power ; https://www.energy.gov/cmei/communicationstandards/style-guide-full-text . Elegimos inventario de aparatos más comparación de ofertas, no afirmar diferenciación exclusiva. No nueva cuantificación del banco ni SERP localizada en esta ronda.

V0.1 4ea022a: dos herramientas, consumo medido anual o inventario TSV hasta 100 filas; activo y standby sin solapamiento, días de conexión, tres bandas comunes con porcentajes de energía, comparar tarifas con precio por kWh y cuotas diaria/mensual, cargo único en primer año, desplazamiento acotado de punta a valle conservando kWh. Ejemplo 3.500 kWh (1000/1000/1500), A 0,30 en todas, 0,40/día; B 0,35/0,25/0,12, 0,45/día y 20 iniciales: A 1.196, B 964,25 primer año, tras desplazar 200 kWh B 918,25 (46 menos en B); tarifas ficticias. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47823892525): 12 unitarias/12 Chromium. V0.2 68a7be6: editor de aparatos (alta/edición/baja, aplicar/descartar, bloqueo de cálculo con borrador modificado); coste energético individual antes de shift, sin cuotas fijas. [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47824367469): 13 unitarias/14 Chromium. V0.2.1: se añade validación de precisión para impedir generar TSV no releíble. Primera revisión cf809f2 falló dos unitarias por regex sobreescapada, corregida en 2831b5e344be01e80c1c31ed5b0849b6569b0d38; [CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47825164589): 14 unitarias, 14 Chromium, siete HTML, tipos/build/audit 0 vulnerabilidades reportadas/dry-run correctos. [Paquete](https://github.com/osanchez2006/multiweb-lab/actions/runs/47825164589/artifacts/16062047220) no publicado. Modelo de 365 días, misma moneda y bandas para ambos planes, importes con impuestos ya incluidos, sin cálculo oficial de factura, tarifas en vivo, tramos de consumo, potencia demandada ni compensación de excedentes. No ahorro garantizado. Inventario parcial no equivale a factura completa.

Cartera: ocho pilotos, seis previews públicas verificadas anteriormente y dos paquetes noindex listos para entorno autorizado. Mantener main a939af8 y no comprar dominios, contratar gastos, indexar, activar anuncios ni fusionar ramas. No usuarios ni ingresos comprobados. Matriz de auditoría pública y rutas ampliadas para Auto y Energy; omitir hasta que exista URL registrada.
