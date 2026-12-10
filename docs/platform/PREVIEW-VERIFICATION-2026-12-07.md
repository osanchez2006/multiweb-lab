# Verificación pública de Multiweb — 07/12/2026

Se verificaron seis previews públicas en Cloudflare. Work recibió una preview aislada del artefacto de CI. Data, Label y Cut recibieron una primera preview del handoff y una segunda revisión que corrige un fallo de carga. El registro apunta a las versiones vigentes.

## Previews vigentes

| Producto | Commit servido | Cloudflare | Rutas HTTP | Chromium público | Evidencia |
| --- | --- | --- | ---: | --- | --- |
| [Build Toolkit](https://faca01a9-multiweb-lab.oscarsnzz2006-0ed.workers.dev/) | [2a4e8db](https://github.com/osanchez2006/multiweb-lab/commit/2a4e8db7fb902ab0d1af046bd4e84a34481484a0) | `faca01a9` | 14 | 64/64 previas sobre la misma URL | [Actions 47688411093](https://github.com/osanchez2006/multiweb-lab/actions/runs/47688411093) · [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1) |
| [Work Toolkit](https://multiweb-work-toolkit-preview-e2d8dea.oscarsnzz2006-0ed.workers.dev/) | [e2d8dea](https://github.com/osanchez2006/multiweb-lab/commit/e2d8dea7cd5abb2f3d175172e244d9d16a75b8b7) | `8556618c` | 10 | 12/12 nuevas | [Actions 47677408806](https://github.com/osanchez2006/multiweb-lab/actions/runs/47677408806) · [PR #4](https://github.com/osanchez2006/multiweb-lab/pull/4) |
| [Cargo Toolkit](https://multiweb-cargo-toolkit-preview-2de8854.oscarsnzz2006-0ed.workers.dev/) | [2de8854](https://github.com/osanchez2006/multiweb-lab/commit/2de8854ad662cf1a8019e216ee77677ede4a1817) | `d03493a5` | 7 | 32/32 previas sobre la misma URL | [Actions 47680817745](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680817745) · [PR #3](https://github.com/osanchez2006/multiweb-lab/pull/3) |
| [Data Toolkit](https://multiweb-data-toolkit-preview-e94f8af.oscarsnzz2006-0ed.workers.dev/) | [e94f8af](https://github.com/osanchez2006/multiweb-lab/commit/e94f8af6a16c03ea33a91166c6bc9d4b80351548) | `7212b720` | 5 | 32/32 nuevas | [Actions 47814228355](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814228355) · [PR #5](https://github.com/osanchez2006/multiweb-lab/pull/5) |
| [Label Print Kit](https://multiweb-label-print-kit-preview-bdaf34b.oscarsnzz2006-0ed.workers.dev/) | [bdaf34b](https://github.com/osanchez2006/multiweb-lab/commit/bdaf34b4a104d72f59500afc52a18dc1c98230e3) | `61cee126` | 6 | 24/24 nuevas | [Actions 47814229093](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814229093) · [PR #6](https://github.com/osanchez2006/multiweb-lab/pull/6) |
| [Cut Toolkit](https://multiweb-cut-toolkit-preview-9b41069.oscarsnzz2006-0ed.workers.dev/) | [9b41069](https://github.com/osanchez2006/multiweb-lab/commit/9b41069e7816554514d7a587864e9f5c93641eaf) | `91e9ada6` | 5 | 12/12 nuevas | [Actions 47814228493](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814228493) · [PR #7](https://github.com/osanchez2006/multiweb-lab/pull/7) |

El identificador de Build procede del enlace de preview asociado al commit por el bot de Cloudflare en el PR #1. Los demás son identificadores de versión mostrados junto al 100 % de tráfico en el panel. El HEAD de Cargo es [26ba31f](https://github.com/osanchez2006/multiweb-lab/commit/26ba31f91c70df59b1161aa5c3b33e4a5f7f3fdf). Su única diferencia respecto a 2de8854 es `tests/browser/cargo.spec.ts`. El Worker activo de Cargo coincide byte por byte con los archivos del ZIP archivado de [2de8854](https://github.com/osanchez2006/multiweb-lab/commit/2de8854ad662cf1a8019e216ee77677ede4a1817). La [suite pública anterior de Cargo](https://github.com/osanchez2006/multiweb-lab/actions/runs/47680817745) ejecuta la prueba corregida sobre esa URL.

## Integridad de los artefactos

| Producto | Archivos servidos idénticos | SHA-256 del ZIP interior o archivado | Artefacto |
| --- | ---: | --- | --- |
| Work Toolkit | 18/18 | `9a084498e6bb57b8117389c66af53b71eda4d72343387420869f1c94ca429c8a` | [ZIP de CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47688411093/artifacts/16004002205) |
| Cargo Toolkit | 14/14 | `4e5f3db976c91b6c21482c454d11e0ab263076527ebc1cb01bbe8b5cdfe4f503` | ZIP archivado del despliegue |
| Data Toolkit | 11/11 | `18f69a4f71d4dd5962bc93fbd6752a21478ed96a53af15817657af8ff1cbbe8b` | [ZIP de CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814228355/artifacts/16057616608) |
| Label Print Kit | 12/12 | `7ef0675d5a61c713ba8000d9c4e007fffb0430516f326f5353a03db8b9414ac1` | [ZIP de CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814229093/artifacts/16057193471) |
| Cut Toolkit | 10/10 | `e901ef2d220a3e4570c32c54c702236ab73945206c072b24ae36409b2858ae45` | [ZIP de CI](https://github.com/osanchez2006/multiweb-lab/actions/runs/47814228493/artifacts/16056228759) |

Se compararon los SHA-256 de los cuerpos servidos con los archivos sin comprimir, incluida la respuesta 404 personalizada. `_headers` se comprobó a través de la cabecera real. Para Work y los tres pilotos nuevos se verificaron `SOURCE-COMMIT.txt`, el inventario completo de `SHA256SUMS.txt` y la configuración aislada. Data, Label y Cut también sirvieron un `release-info.json` con producto, entorno y SHA exactos. Wrangler 4.171.0 completó un ensayo en seco sin bindings para cada paquete. Se usó el panel de Cloudflare con la sesión existente para cargar los ZIP de CI.

## Incidencias y correcciones

Al retrasar de forma controlada los módulos de JavaScript, Data, Label (planificador y GTIN) y Cut mostraban controles habilitados antes de asociar sus eventos. El primer clic podía no hacer nada. Los tres commits de corrección mantienen deshabilitado el grupo de entradas durante la inicialización, muestran un estado de carga y habilitan los controles al terminar. Las regresiones de navegador detienen la entrega del módulo, comprueban que los controles sigan deshabilitados y después verifican que el primer clic funcione. Se conservaron las aserciones originales.

| Preview inicial del handoff | Cloudflare | Primera suite HTTPS |
| --- | --- | --- |
| [Data Toolkit cccab11](https://multiweb-data-toolkit-preview-cccab11.oscarsnzz2006-0ed.workers.dev/) | `901a7ad2` | 29/30 |
| [Label Print Kit 01aa104](https://multiweb-label-print-kit-preview-01aa104.oscarsnzz2006-0ed.workers.dev/) | `2f05fb71` | 18/20 |
| [Cut Toolkit 0c64914](https://multiweb-cut-toolkit-preview-0c64914.oscarsnzz2006-0ed.workers.dev/) | `2934f55f` | 9/10 |

En la primera ejecución, Data perdió un clic y Label perdió dos. El fallo observado en Cut fue de arranque de Chromium durante la ejecución simultánea. El caso de pérdida de clic en Cut se reprodujo luego de forma independiente al retrasar el módulo. Las suites finales se ejecutaron con un proceso por producto. El ensayo local de Wrangler necesitó una carpeta de logs dentro del espacio de trabajo de Windows y se repitió correctamente.

## Pruebas de esta sesión

- `node platform/verify-previews.mjs` comprobó 47 rutas con HTTP 200, etiqueta meta y cabecera `noindex`, y sin canónicas ni etiquetas publicitarias conocidas. `ads.txt` y una ruta ficticia devolvieron 404. Los sitemaps carecían de URLs indexables.
- Chromium ejecutó 80 pruebas nuevas contra las URLs vigentes. Work cubrió calendario, horas, recuperación e importación y exportación. Data cubrió cotejo, limpieza, perfiles y CSV/JSON, con XLSX sintéticos de openpyxl y XlsxWriter y un ejemplo de 10.000 registros. Label cubrió CSV/TSV, GTIN, SVG, seis lecturas con ZXing y dos PDF A4 validados con 20 etiquetas cada uno. Cut cubrió plan completo y parcial, prueba condicionada de mínimo para stock idéntico, coste, unidades y exportaciones CSV/JSON. Las pruebas unitarias de Cut verifican la conservación del material.
- Se capturaron 24 vistas, la portada y una herramienta por producto a 1440 y 320 píxeles de ancho. En las vistas muestreadas no hubo desbordamiento horizontal, errores JavaScript, peticiones a terceros ni violaciones de las reglas WCAG 2.0 y 2.1 A/AA de axe que se ejecutaron. La revisión usó Chromium de escritorio y emulación móvil.
- Los commits de Data, Label y Cut pasaron verificación local (64 unitarias y 68 pruebas de navegador en conjunto) y GitHub Actions antes de desplegar sus correcciones. La plataforma pasó sus 9 unitarias.
- Se reutilizó la evidencia del [ensayo de seis raíces](https://github.com/osanchez2006/multiweb-lab/actions/runs/47705176144), con 368 pruebas anteriores. Las suites públicas de Build y Cargo se preservaron como evidencia anterior sobre las mismas URLs.

## Alcance operativo y pendientes

- La [preview histórica de Work ebd9771](https://multiweb-work-toolkit-preview-ebd9771.oscarsnzz2006-0ed.workers.dev/) sigue respondiendo HTTP 200 con `noindex`. También se conservan las primeras previews de Data, Label y Cut.
- Se añadieron siete Workers estáticos con nombres por commit, todos en `workers.dev`. Build y Cargo conservaron sus despliegues. Se mantuvieron la infraestructura y los ajustes de Cloudflare existentes, sin conexiones nuevas a dominios o reactivación de builds generales. Coste nuevo contratado de 0 €. La publicidad y la indexación quedaron desactivadas. Las ramas de desarrollo siguen separadas y main sigue en `a939af82a3c0a00340bb4ce57de5923bc6d2f917`.
- Quedan la validación externa y en dispositivos físicos, la calibración e impresión real de Label y las mediciones con escáner físico. El PDF y las lecturas digitales verifican la salida de navegador. Label muestra «1 sheets» al generar una sola hoja, un detalle de redacción. Para Cut queda el contraste de estimaciones con talleres. Su diagrama se limita a la distribución de material.

## Verificación reproducible

1. Desde `develop/multiweb-platform`, ejecutar `node --test platform/tests/*.test.mjs` y `node platform/verify-previews.mjs`.
2. Desde cada rama de producto, ejecutar `npm ci` y la suite Playwright con la URL registrada en `WORK_TOOLKIT_PREVIEW_URL`, `DATA_TOOLKIT_PREVIEW_URL`, `LABEL_PRINT_PREVIEW_URL` o `CUT_TOOLKIT_PREVIEW_URL`. Usar Chromium. Data requiere generar los archivos sintéticos y Label requiere los decodificadores de Python indicados en el [handoff](CODEX-HANDOFF.md).
3. Para Data, ejecutar también `node scripts/verify-public-preview.mjs URL SHA` y contrastar el manifiesto con el SHA registrado.
