# V74 — Actualización transversal de seguridad (10/12/2026)

A partir del ensayo V73 (48530993597) y la CI Energy 48531191737, se aplica a nueve ramas el override css-what 8.1.0, sustituyendo únicamente su entrada del lock generada por npm. Se cotejaron las entradas Astro, SVGO, css-select y css-what de cada lock con Energy antes de modificar. No se modifica la aplicación, Astro 7.4.14 ni se relaja npm audit. Los tres avisos GHSA de V73 afectan a la cadena de compilación; no hay evidencia de compromiso de previews estáticas.

| Producto | Commit corregido | CI | Unitarias | Chromium |
|---|---|---|---:|---:|
| Build | b66b71f5cfb46064b53212b4ed327c9445b87aeb | 48547562329 |49|64|
| Work | 81b7cca23a2ea83ac7ed573c0bc0755f43505994 |48547585598|41|18|
| Cargo |736385ef74ce1ab4d63a6574187c365605f1f487|48547612478|51|32|
| Data |545f1f95453b59101046655d123b6ca99704e742|48547691596|31|42|
| Label |50f297cb1b903450b684ca91bb517bf0db18ef8b|48547715178|18|30|
| Cut |a1a1a0c2f19b13a5ec9925d9be37d9a943ca585f|48547742002|20|20|
| Auto |13875237022e9bf0fb984f9eca3fcd6b18f82ca8|48547808590|23|24|
| PDF |de8aa1c8595bb0a879e94ad829afeec3b8d9af16|48547833588|10|18|
| Image |8fbf1610317df5be38ed2e1aaff5e8c0aa01e33a|48547861722|9|18|
| Energy (V73) |9514483a368e43063df7fdb2893001bd6cd8b054|48531191737|14|20|

Nueve CI nuevas success: 252 unitarias y 266 Chromium; cada una reporta cero vulnerabilidades npm y dry-run. Incluyendo Energy V73, 266 unitarias y 286 Chromium (552 ejecuciones, no casos únicos). No sumar pruebas de empaquetado repetidas. Se preparan paquetes aislados para Build, Work y Cargo; seis productos generan artefactos en CI propia y Energy conserva el paquete V73. No desplegar ni cambiar main/registry, indexación o monetización. Facturación CI no auditada.
