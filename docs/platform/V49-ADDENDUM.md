# Anexo para la siguiente versión del documento empresarial Multiweb

Fase del 4 al 5 de diciembre de 2026. El documento maestro V49 y sus CSV de investigación no estaban disponibles para esta entrega. El contexto proporcionado identifica 45.551 palabras clave, 35 CSV consolidados, 56 consultas auditadas y 15 familias. Las valoraciones estratégicas de partida son Build 80/100, Work 78/100 y Cargo 76/100. Registra estas cifras como contexto recibido. El estado técnico se añade como evidencia por rama y commit, sin sustituir el histórico del maestro.

## Fichas de la fase

| Producto | Objetivo | Rama | Evidencia previa o destino de entrega |
| --- | --- | --- | --- |
| Build Toolkit | V4 con evolución del flujo de proyectos y compra | `develop/build-toolkit` | [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1) · [preview V4](https://8dc5e362-multiweb-lab.oscarsnzz2006-0ed.workers.dev/) · [preview histórica V3.1](https://ef392095-multiweb-lab.oscarsnzz2006-0ed.workers.dev/) |
| Work Toolkit | V1 para vincular rotaciones, turnos y horas reales | `develop/work-toolkit` | Registrar commit, pruebas, PR y URL propia cuando se comprueben |
| Cargo Toolkit | V1 para combinar embalaje, peso facturable y tarifas propias | `develop/cargo-toolkit` | Registrar commit, pruebas, PR y URL propia cuando se comprueben |
| Multiweb | Plantilla, auditoría de artefactos, registro y procedimiento de lanzamiento | `develop/multiweb-platform` | [Base técnica y automatización](../../platform/README.md) |

Actualiza el [registro de evidencias](../../platform/registry.json) desde el informe de las ramas. Para cada piloto, añade funciones entregadas, faltantes, errores corregidos, resultado por ejecución, rendimientos de laboratorio con su método, limitaciones, estado de Cloudflare y bloqueos comerciales. Mantén identificados el commit local, el commit publicado y el resultado servido si difieren.

### Build Toolkit V4

El commit funcional `8ea4383d6eb2e5def62e25118ea06747c835a31c` reúne cantidades compradas parciales, costes pendientes, agrupación por cotizaciones compatibles y duplicación de habitaciones. El último commit documental verificado en la fase es `d49c11699e9fa87f294999f38944886b303cf050`. La PR sigue abierta. [Cambios y verificación](https://github.com/osanchez2006/multiweb-lab/pull/1)

Las pruebas pasaron en 44 casos unitarios y 64 Chromium, con compilación de 15 páginas, sin avisos en npm audit y 42 activos en Wrangler dry-run. La preview fija respondió HTTP 200 con `noindex` en 14 rutas y devolvió 404 en `ads.txt`. Dos pruebas Chromium adicionales sobre la preview comprobaron los flujos principales, entre ellos una compra parcial persistida y un proyecto con 50 habitaciones, 120 estimaciones, 100 artículos manuales y 220 líneas a 320 px. En el laboratorio de la preview pública, el LCP fue de 548 ms en portada y proyectos y 656–704 ms en herramientas, con CLS máximo 0,00023. El perfil utilizó 1,6 Mbps de bajada, 150 ms y CPU ×4. [Cloudflare Workers Builds](https://github.com/osanchez2006/multiweb-lab/runs/145421842130)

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
