# Consolidación Multiweb — 5 de diciembre de 2026

Este registro complementa V49-ADDENDUM.md sin sustituir el histórico ni afirmar que se han recuperado los commits locales de Codex.

| Producto | Evidencia remota | Verificación pendiente |
| --- | --- | --- |
| Build Toolkit V4 | d49c11699e9fa87f294999f38944886b303cf050, [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1). Codex reporta 44 unitarias, 64 Chromium y 2 comprobaciones adicionales de preview. | Reproducción independiente, validación con usuarios y lanzamiento comercial. |
| Cargo Toolkit V1 | 7103f35200945f3af258b36161d01f4aa51ce7b3, [PR #3](https://github.com/osanchez2006/multiweb-lab/pull/3): Codex reporta 42 unitarias y 20 Chromium. El commit posterior [e061c85](https://github.com/osanchez2006/multiweb-lab/commit/e061c85f27620deffdc3a86c5c35d702d7a863bc) incorpora guardas de publicación, rechazo de ediciones obsoletas, recuperación de datos corruptos y CI. | Las nuevas pruebas requieren resultado de CI. Preview pública no verificada. |
| Work Toolkit V1 | Codex reporta commit local b8aed7d, 34 unitarias y build. El commit y la rama no se encuentran en GitHub. | Recuperar el entorno original o un parche, publicar sin perder trabajo, finalizar Chromium y preview. |
| Plataforma | [PR #2](https://github.com/osanchez2006/multiweb-lab/pull/2), base publicada 255ca7b0f643d9f87d3bd384a0630c20bf041615. Codex reporta correcciones locales d07a8bf aún no publicadas. | Recuperar correcciones, actualizar registro y anexo; ejecutar CI de scaffold añadido en esta fase. |

## Decisiones de esta intervención

- No modificar main, ni fusionar PR, ni configurar dominios o publicidad.
- Mantener la revisión de la plataforma aislada en archivos nuevos, para reducir conflictos con el trabajo local no recuperado.
- CI sin credenciales ni despliegue; verificar un proyecto generado desde la plantilla.
- No considerar el build de preview un lanzamiento comercial ni las pruebas técnicas una demostración de demanda o rentabilidad.
- Antes de promover productos, adoptar raíces o repositorios separados con Worker, dominio y almacenamiento independientes.

## Acciones siguientes

1. Confirmar resultados de CI y corregir fallos reproducibles.
2. Recuperar las dos entregas locales de Codex antes de reconstruirlas.
3. Crear o verificar previews de Cargo y Work en Workers dedicados, con noindex y sin publicidad.
4. Actualizar registro y anexo acumulativo con evidencia exacta de cada commit.
5. Validar tareas con usuarios reales y aprobar la arquitectura de publicación antes de comprar dominios.

Objetivo empresarial sin cambios: 10 webs y 2.000 euros de beneficio mensual antes de impuestos como metas iniciales, no límites. No hay datos de rentabilidad observada.
