# V81 · Despliegue de Build Prep Kit

**10 de diciembre de 2026 · Validación externa abierta · Indexación y publicidad desactivadas**

## Despliegue y trazabilidad

| Elemento | Resultado verificado |
| --- | --- |
| URL pública | [buildprepkit.com](https://buildprepkit.com/) |
| Código publicado | [`b7c86c1f899c921bc6a165eac306a5cc42edf7c6`](https://github.com/osanchez2006/multiweb-lab/commit/b7c86c1f899c921bc6a165eac306a5cc42edf7c6), punta de `develop/build-toolkit` |
| CI del producto | [Ejecución 48608332697](https://github.com/osanchez2006/multiweb-lab/actions/runs/48608332697), completada con éxito para ese SHA |
| Worker aislado | `build-prep-kit`, versión `b887e459`, 100 % del tráfico, cargada a las 20:08:20 UTC (21:08 en Madrid) |
| Tipo de entrega | Astro estático, sin script Worker, bindings, bases de datos ni almacenamiento adicional |
| Alias técnico | [Worker en workers.dev](https://build-prep-kit.oscarsnzz2006-0ed.workers.dev/), con `noindex` |
| Preview histórica | [Build Toolkit V4](https://faca01a9-multiweb-lab.oscarsnzz2006-0ed.workers.dev/), `2a4e8db7fb902ab0d1af046bd4e84a34481484a0`, conservada y con `noindex` |
| Ramas | El informe se publica en `develop/multiweb-platform`. `main` se conserva en `a939af82a3c0a00340bb4ce57de5923bc6d2f917`. |

La compilación partió de un checkout limpio del SHA aprobado y del lockfile, con Node 24.20 y las variables de publicación desactivadas. El ZIP de 139.058 bytes se volvió a abrir y se compararon sus 27 archivos con la salida local. SHA-256 del ZIP `c44d8d2dea05fe38765b16a149addda93aa2902f066cdcd64445ad8d16292918`. El ensayo con Wrangler 4.171.0 finalizó correctamente. Se verificaron los SHA-256 de los **26 recursos servidos por HTTP** en el alias técnico antes de conectar y en el dominio público después. El archivo restante es `_headers`. Su efecto se comprobó en las respuestas HTML. [Paquete publicado](evidence/build-prep-kit-v81/build-prep-kit-b7c86c1-noindex.zip) · [SHA del código](evidence/build-prep-kit-v81/SOURCE-COMMIT.txt) · [Hashes del paquete](evidence/build-prep-kit-v81/SHA256SUMS.txt) · [Dominio público](evidence/build-prep-kit-v81/http-buildprepkit.com.json) · [Alias técnico](evidence/build-prep-kit-v81/http-build-prep-kit.oscarsnzz2006-0ed.workers.dev.json).

Cloudflare creó los dominios personalizados del Worker para el ápice y `www`. Ambos resuelven en IPv4 e IPv6. Los certificados públicos validaron ambos nombres con TLS 1.3. La muestra del certificado de borde, emisor WE1, vence el 8 de febrero de 2027. Cloudflare mostraba el certificado universal activo. El acceso por HTTP al ápice y por HTTP o HTTPS a `www` devuelve un único 301 al ápice HTTPS y conserva ruta y parámetros. El ensayo usó `/calculators/flooring/?source=v81&ref=qa`. `www` emplea una regla de redirección simple autorizada. El ápice usa Always Use HTTPS. [DNS, certificados y respuestas](evidence/build-prep-kit-v81/dns-tls-redirects.json) · [Dominios personalizados](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) · [Regla de redirección](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/).

**Reversión.** Este Worker tiene una primera versión. Para futuras actualizaciones, registrar y retener la versión estable y revertir desde Deployments si falla la comprobación pública. Si hay que retirar esta primera beta, desvincular los dos dominios personalizados del Worker y desactivar la regla específica de `www`. El historial de previews y el ZIP verificado permiten conservar la evidencia y volver a publicar la misma compilación. Tras una reversión se deben repetir la comprobación de DNS, las redirecciones y la comparación de hashes.

## Comprobaciones funcionales

| Comprobación | Resultado |
| --- | --- |
| Astro y TypeScript | 61 archivos, 0 errores, 0 advertencias y 0 sugerencias |
| Pruebas unitarias del producto | 49 de 49 |
| Pruebas de plataforma tras actualizar el registro | 11 de 11 |
| Chromium contra el dominio real | 66 de 66, 33 en escritorio y 33 con Pixel 7 emulado, sin omisiones |
| HTTP | 14 páginas con 200 y una ruta inexistente con 404 de marca |
| Enlaces y anclas | 30 URL o anclas distintas inspeccionadas. 29 con 200 y un salto a contenido correctamente resuelto en la página 404 |
| Previews | 69 rutas HTML de las diez previews activas del registro, todas con `noindex` en HTML y cabecera. Las portadas de los 20 orígenes históricos identificados en el registro y la documentación también devuelven 200 con ambas directivas. |

Los recorridos cubrieron suelos, pintura, baldosas, hormigón, adoquines, ladrillo, grava y papel pintado. Se comprobaron entradas inválidas, conversión métrica e imperial, habitaciones, presupuestos, materiales manuales, compras parciales, exportación CSV, copia JSON, restauración y persistencia. El escenario sintético de tres habitaciones verificó 10 cajas de suelo (250 EUR), 9,24 L y 2 botes de pintura (56 EUR), 147 baldosas y 19 cajas (218,50 EUR), con un total de **524,50 EUR**. [Prueba del recorrido](https://github.com/osanchez2006/multiweb-lab/blob/b7c86c1f899c921bc6a165eac306a5cc42edf7c6/tests/browser/audit-project.spec.ts) · [Enlaces y referencias históricas](evidence/build-prep-kit-v81/links.json) · [20 orígenes históricos](evidence/build-prep-kit-v81/historical-origins.json) · [69 rutas de preview](evidence/build-prep-kit-v81/historical-routes.txt) · [Verificador del registro](../../platform/verify-previews.mjs).

**Proyecto grande.** Se importó un JSON sintético de 111.343 bytes con 50 habitaciones, 120 estimaciones y 100 materiales manuales. El filtro y el CSV devolvieron 1.040 cajas pendientes, 26.000 EUR y 2.100 GBP como subtotales independientes. La copia JSON conservó las 270 entradas y la recarga recuperó el proyecto en ambos perfiles. Tiempos de una ejecución en escritorio y móvil con CPU ×4, respectivamente. Importación 147 y 730 ms, filtro 101 y 281 ms, recarga 250 y 547 ms. [Evidencia funcional](evidence/build-prep-kit-v81/large-project.json) · [Lista móvil](evidence/build-prep-kit-v81/large-project-mobile.jpg) · [Lista en escritorio](evidence/build-prep-kit-v81/large-project-desktop.jpg).

## Marca, capturas y accesibilidad

Se comprobaron los nombres de marca de cabecera y pie, portada, calculadoras, títulos de pestaña, descripciones, Open Graph, favicon, páginas informativas, privacidad, términos y 404. La marca visible es **Build Prep Kit**. Los CSV y JSON observados usan nombres de archivo con `build-prep-kit`. Se mantienen la clave histórica `build-toolkit.projects` y el identificador de eventos `buildtoolkit:ads-consent` para preservar compatibilidad.

Se revisaron las capturas del dominio público en los cinco anchos solicitados. Las 75 vistas tuvieron un único `h1` y no desbordaron el ancho de la ventana. Las 51 comprobaciones automatizadas con axe, reglas WCAG 2.0 y 2.1 A/AA, devolvieron cero infracciones. La herramienta registró cinco errores de recurso 404 esperados, uno por cada visita a la ruta de prueba inexistente. No se observaron otros errores de consola ni peticiones de página a otros orígenes durante esas vistas. La revisión usó Chromium y emulación móvil. Queda pendiente la validación con dispositivos físicos y tecnologías de asistencia. [Registro por vista](evidence/build-prep-kit-v81/visual.json) · [Capturas completas](evidence/build-prep-kit-v81/captures/).

| Ancho | Capturas del dominio publicado |
| --- | --- |
| 320 px | [Las 15 vistas](evidence/build-prep-kit-v81/boards/viewport-320.jpg) |
| 390 px | [Las 15 vistas](evidence/build-prep-kit-v81/boards/viewport-390.jpg) · [Resultado de suelos](evidence/build-prep-kit-v81/captures/390-flooring-detail.jpg) |
| 768 px | [Las 15 vistas](evidence/build-prep-kit-v81/boards/viewport-768.jpg) |
| 1024 px | [Las 15 vistas](evidence/build-prep-kit-v81/boards/viewport-1024.jpg) |
| 1440 px | [Las 15 vistas](evidence/build-prep-kit-v81/boards/viewport-1440.jpg) · [Formulario y resultado de baldosas](evidence/build-prep-kit-v81/captures/1440-tile-detail.jpg) |

## Rendimiento de laboratorio

Se hicieron **30 navegaciones** con caché de navegador desactivada, tres por ruta y perfil. Chromium usó Pixel 7 emulado a 390 px, latencia simulada de 150 ms, red de 1,6/0,75 Mb/s y CPU ×4. El perfil de escritorio usó 1440 px, 40 ms, 10/5 Mb/s y CPU ×1. TBT aproxima el bloqueo sumando el exceso de 50 ms de las tareas largas desde FCP hasta tres segundos después de `load`. La transferencia incluye la navegación y los recursos que registra Chromium. Son medidas de laboratorio. Siguen pendientes las métricas de campo y una muestra de usuarios reales.

| Perfil | Ruta | LCP (ms) | CLS | TBT (ms) | Carga (ms) | Transferencia (KiB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Móvil | Portada | 552 | 0 | 0 | 857 | 51,4 |
| Móvil | Suelos | 584 | 0 | 0 | 1035 | 85,5 |
| Móvil | Pintura | 768 | 0 | 73 | 1113 | 85,4 |
| Móvil | Baldosas | 620 | 0 | 0 | 1042 | 85,4 |
| Móvil | Proyectos | 548 | 0 | 0 | 927 | 67,0 |
| Escritorio | Portada | 212 | 0,01036 | 0 | 261 | 51,4 |
| Escritorio | Suelos | 256 | 0,00085 | 0 | 324 | 85,5 |
| Escritorio | Pintura | 248 | 0,00087 | 0 | 311 | 85,4 |
| Escritorio | Baldosas | 264 | 0,00269 | 0 | 340 | 85,4 |
| Escritorio | Proyectos | 196 | 0,00697 | 0 | 257 | 67,1 |

Pintura presenta el mayor LCP y TBT en el perfil móvil. Su peor pasada registró 796 ms de LCP y 81 ms de bloqueo. Es la primera ruta que conviene volver a medir con hardware móvil lento tras futuros cambios en fuentes, scripts o monetización. Para reproducir, copiar `measure-performance.mjs` a la raíz del checkout aprobado, ejecutar `npm ci`, disponer de Chromium de Playwright y ejecutar `node measure-performance.mjs`. [Muestras y medianas](evidence/build-prep-kit-v81/performance.json) · [Medición reproducible](evidence/build-prep-kit-v81/measure-performance.mjs).

## SEO, seguridad y preparación comercial

Todas las páginas HTML auditadas llevan meta robots `noindex` y cabecera `X-Robots-Tag: noindex, nofollow`. `robots.txt` permite rastreo para que los buscadores puedan leer la directiva. El sitemap devuelve 200 con cero URL. El HTML de prepublicación omite canónicas y `og:url`. Están presentes los títulos, descripciones, favicon y Open Graph básico con el nombre actualizado. La muestra no incluye `og:image` ni datos estructurados JSON-LD. Las URL de navegación usan barra final. La variante de pintura sin barra devuelve 307 hacia la URL normalizada. Las páginas de información, metodología, privacidad y términos están en `/about/`, `/how-it-works/`, `/privacy/` y `/limitations/`. [Comprobación HTTP](evidence/build-prep-kit-v81/http-buildprepkit.com.json).

Google Search Console admite verificar una propiedad de dominio mediante TXT de DNS en Cloudflare. La preparación futura consiste en revisar textos y canónicas, definir el contacto y titular reales y obtener autorización para habilitar la indexación de las páginas públicas. Después corresponde verificar en Search Console y enviar el sitemap indexable. La zona de proyectos debe conservar `noindex` según el checklist del producto. Verificar propiedad y habilitar indexación son pasos independientes. [Verificación de Search Console](https://support.google.com/webmasters/answer/9008080) · [Checklist del producto](https://github.com/osanchez2006/multiweb-lab/blob/b7c86c1f899c921bc6a165eac306a5cc42edf7c6/docs/RELEASE-CHECKLIST.md).

`/ads.txt` devuelve 404 en esta fase. Para AdSense, primero corresponden revisión de contenido y privacidad, autorización del titular, verificación del sitio y evaluación por Google. Preparar el identificador real de editor y publicar su línea autorizada en `ads.txt` si se adopta ese método. Revisar la CMP certificada aplicable al EEE, Reino Unido y Suiza antes de servir anuncios allí. La beta carece de anuncios o rastreadores comerciales activos. [Añadir un sitio a AdSense](https://support.google.com/adsense/answer/12131223) · [Guía de ads.txt](https://support.google.com/adsense/answer/12171612) · [CMP de Google](https://support.google.com/adsense/answer/13554116).

Cloudflare termina TLS y redirige el tráfico inseguro. El despliegue no incluye un API ni bindings. Los proyectos se guardan en el almacenamiento local del navegador y las importaciones y exportaciones del recorrido ocurrieron en el cliente. La muestra HTTPS carece de HSTS, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y protección explícita contra framing. Cloudflare emite cabeceras propias de diagnóstico de red (NEL). Se inspeccionaron las respuestas y el comportamiento público en Chromium. Queda pendiente una revisión de seguridad específica si se amplía la superficie del producto. [Cabeceras medidas](evidence/build-prep-kit-v81/dns-tls-redirects.json).

## Incidencias para la siguiente revisión

| Página y gravedad | Reproducción y resultado actual | Resultado esperado y propuesta |
| --- | --- | --- |
| Pie, `/about/` y `/contact/` · media, previa a publicación comercial | Buscar un medio de contacto desde el pie o About. No aparece un canal y `/contact/` devuelve 404. Los términos sí están enlazados en `/limitations/`. | Incorporar una vía de contacto real aprobada con enlace visible desde información y privacidad. Revisar alcance y titularidad de los textos existentes. |
| Calculadoras a 320–768 px · baja | Abrir suelos, pintura o baldosas con los datos iniciales. El primer pantallazo muestra los campos y el resultado del ejemplo queda más abajo. Comparar con el diseño en dos columnas de 1024 px. | Medir en sesiones externas si se encuentra el resultado. Probar un enlace visible a la estimación o un resumen compacto manteniendo el foco y el orden del formulario. |
| `/projects/` en móvil, proyecto grande · baja | Importar la muestra sintética y abrir la lista. Cada material manual repite tres botones y aumenta el recorrido vertical. | Evaluar acciones agrupadas accesibles y una navegación más corta por habitación o filtro antes de cambiar flujos ya verificados. |
| HTTPS y protección del documento · media, previa a publicación comercial | Inspeccionar la respuesta HTTPS de suelos y las cabeceras en el registro DNS/TLS. La conexión es válida y faltan las seis cabeceras registradas. | Ensayar CSP primero en modo de informe, confirmar compatibilidad con CSV, esquemas e importación local y añadir protecciones compatibles. Considerar HSTS tras comprobar HTTPS estable y el procedimiento de reversión. |

Estas incidencias permiten continuar con validación externa. La V81 cambia infraestructura y documentación. Las correcciones de producto y contenido quedan para la siguiente revisión de ChatGPT.

## Costes y cuotas

La zona está en **Cloudflare Free** y Facturación mostró **Workers Free activo a 0 USD**. La entrega consta de 27 archivos y cero bindings. La zona añadió una regla `www` de un máximo de 10 reglas de redirección simple. El listado pasó de 18 a 19 aplicaciones, incluida la nueva. Cloudflare documenta hasta 20.000 activos por Worker, 25 MiB por activo y 100 Workers por cuenta en Free. Los activos estáticos se sirven gratuitamente y sus peticiones son ilimitadas. El límite de 100.000 solicitudes diarias y 10 ms de CPU por invocación se aplica a la ejecución de código del Worker. El panel no presentó un contador de consumo para este Worker estático. Las cifras de capacidad son límites publicados. [Activos estáticos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Límites de Workers](https://developers.cloudflare.com/workers/platform/limits/) · [Límites de redirecciones](https://developers.cloudflare.com/rules/url-forwarding/).

La cuenta muestra **11,17 USD/año** para renovar el dominio ya registrado, con renovación automática programada para el 10 de noviembre de 2027 y vencimiento el 10 de diciembre de 2027. Es el precio que figuraba en el panel el día de la revisión. El despliegue añadió **0 USD de gasto contratado** y preservó la configuración de facturación y renovación.

## Siguiente fase

1. Ejecutar validación externa de los recorridos principales con dispositivos físicos y anotar dónde se interrumpe cada recorrido.
2. Incorporar el contacto autorizado, revisar privacidad, términos, contenido y cabeceras de seguridad y repetir la verificación pública.
3. Tras autorización del titular, preparar una compilación indexable con canónicas y sitemap del dominio, validar Search Console y conservar las previews en `noindex`.
4. Preparar AdSense, consentimiento y `ads.txt` únicamente cuando se autorice la fase comercial.
