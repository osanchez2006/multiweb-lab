# V66 — Auditoría independiente y preservación de candidatos (08/12/2026)

Se descargaron los ocho ZIP originales de GitHub Actions. Se comparó SHA-256 exterior con el digest de la API de artefactos (8/8), SHA de origen, ZIP interior, manifiesto completo SHA256SUMS (105/105 archivos), CRC, rutas seguras y duplicados, configuración aislada sin bindings externos, 58 HTML (50 rutas de contenido + ocho 404), meta/cabeceras noindex, ausencia de ads.txt y canónicas y 494 referencias internas resueltas. Ocho enlaces externos son enlaces de navegación, no recursos embebidos; no se comprobó su disponibilidad remota. robots.txt permite rastreo para que el bot pueda leer noindex. Work/Cargo tienen sitemap vacío deliberado y carecen de release-info; los otros seis identifican el SHA exacto. No se modificaron los paquetes. Los hashes exteriores coinciden con la API, no solo con el manifiesto interior.

- work: 558770e01bee6599065f46125160b42f5ec5bc42, artifact 16195666570, 19 archivos, 11 HTML, 146 referencias.
- cargo: 91b2927297b8f7b44b05509da15dcd8c8abbd253, artifact 16196665456, 15 archivos, 8 HTML, 76 referencias.
- label: de85ea00f8d59cdfe2f6823690cccd99227d8e04, artifact 16190206827, 13 archivos, 7 HTML, 50 referencias.
- image: 0b44928b27f751b65ed5ea5ad18cbae1cfdaedcb, artifact 16191159286, 11 archivos, 6 HTML, 39 referencias.
- auto: 55c6ddcff099762ba0c8ce15879d9b3a023839a8, artifact 16190363521, 13 archivos, 7 HTML, 51 referencias.
- energy: 61e78d4cb1d12fc30e06accdeb8b18d8f28f2a72, artifact 16191912502, 11 archivos, 7 HTML, 51 referencias.
- data: d4d3d914b1c3ab201229a1d8e225f877483b8e5c, artifact 16191628788, 12 archivos, 6 HTML, 42 referencias.
- cut: 7498ee4f0ff9344d6710e318a20c28f27b11c690, artifact 16192271937, 11 archivos, 6 HTML, 39 referencias.

Se preserva el registro de hashes en platform/v66-candidate-integrity.json. Copia portable de los ZIP originales, verificador local Python y seis pruebas de verificación (incluidos caminos inválidos, colisión de nombres, symlink y SHA alterado), todas superadas. No se agregan 515 pruebas a estos checks: son evidencias distintas. El navegador local del entorno ChatGPT rechazó la navegación con ERR_BLOCKED_BY_ADMINISTRATOR; no se elude el bloqueo ni se presenta una inspección visual o ejecución nueva como superada. El proyecto conserva las suites CI de V64.

## Gate de publicación

No sustituir registro de entregas hasta verificar la publicación real de cada SHA. Comprobar nombre nuevo, cuenta autorizada, límites y coste; evitar cambios en Workers históricos; dry-run, identidad, cotejo de bytes y HTTP, 404, noindex y pruebas remotas. Mantener las dos versiones Build/PDF ya públicas; cambios de prueba únicamente. No conectar dominios, activar publicidad, indexación, fusionar main o contratar capacidad. Los ZIP siguen siendo candidatos, no publicaciones. La copia local elimina dependencia de retención temporal mientras se conserve de forma íntegra. Revalidar vigencia del software y condiciones de plataforma antes de usarla.

## Próximo experimento: gate de navegador sobre paquetes exactos

El flujo de CI propuesto usa el ZIP intacto, no una recompilación, con hash exterior verificado, y sirve cada paquete localmente en un origen independiente. Verifica rutas de contenido a 1440 y 320 px, sin recursos externos, errores de página ni desbordamiento de ancho general. Es una auditoría de carga y responsive, no una certificación de usabilidad ni un reemplazo de las suites de producto, y no despliega. Registrar resultado real y fallos antes de interpretar el experimento.

## Cierre de la auditoría de navegador

Ejecución [48127203742](https://github.com/osanchez2006/multiweb-lab/actions/runs/48127203742), job 147693329079: success. Los ocho archivos descargados en CI coinciden con los hashes exteriores e interiores; 100/100 cargas (50 rutas × dos viewports), 0 incidencias registradas. Work 20, Cargo 14, Label 12, Image 10, Auto 12, Energy 12, Data 10, Cut 10. Artefacto 16196383838, digest 46fdd4f40ca952b898f5c2d296a2903c8ac6ae0114b629ce83cd6ff5196b4f7c, descargado y comprobado localmente, 100 registros sin issues, H1 y noindex presentes y scrollWidth no superior al viewport. Se incorpora browser-report.json a la copia portable. Se trata de carga de páginas estáticas con Chromium, no pruebas de interacción adicionales, ni Safari físico, ni publicación real. No se contrató capacidad ni se cambió registry o main.