# V63 — Robustez de exportación, borradores y casos límite híbridos (08/12/2026)

Se preservan las diez previews vigentes y main a939af82a3c0a00340bb4ce57de5923bc6d2f917. No lanzamiento, compras, indexación ni publicidad. No confundir candidatos con entregas públicas.

## Image
El parser de perfiles aceptaba nombres de directorio reservados en Windows (CON, PRN, AUX, NUL, COM1–9, LPT1–9), incompatibles con extracción normal. Se rechazan sin distinguir mayúsculas; no se cambia el nombre válido ni el algoritmo de imagen. Regresión de navegador con CON, nul, Com1, LPT9 y COM10 válido. Commit 0b44928b27f751b65ed5ea5ad18cbae1cfdaedcb; CI 48112339251 correcta: 9 unitarias, 18 Chromium, seis HTML, tipos/build, npm audit 0 vulnerabilidades reportadas y dry-run; paquete 16191159286, vence 15/12/2026 16:58:44 UTC. Esta revisión incorpora la prueba V62 de 48 millones de píxeles: 48 salidas de 1000×1000 verificadas por Pillow y ZIP, rechazo de exceso, limpieza de resultados. Tiempos sintéticos 823/829 ms; no son memoria medida ni garantía de rendimiento. La antigua CI 48110688394 sigue sin resultado final al corte, reemplazada como evidencia por la revisión descendiente superada. Preview ad40e9e intacta. No se realizó extracción en Windows físico.

## Energy
El botón de ejemplo y edición de TSV podían descartar borrador no aplicado. Se bloquea edición directa de tabla mientras el borrador esté modificado; el ejemplo informa que se debe aplicar o descartar; ambas acciones desbloquean tabla. Se añade regresión de conservación y recuperación del borrador y se conserva la protección anterior de cálculo. Commit 61e78d4cb1d12fc30e06accdeb8b18d8f28f2a72; CI 48112439893 iniciada, resultado pendiente al registrar. Preview 2cd1052 intacta.

## Auto
La normalización y el formulario exigían consumos de las dos fuentes en PHEV incluso con cuota eléctrica 0% o 100%. Se deshabilitan únicamente campos energéticos no usados para los extremos válidos, se conserva su valor al cambiar cuota, se normalizan a cero los consumos no usados, se mantienen validación de cuota fuera de rango y campos relevantes y se invalida la exportación al editar. Regresión: dos híbridos con 0%/100%, JSON con combustible/electricidad no usados a cero, reactivación al 50%, rechazo de 101%. Commit 55c6ddcff099762ba0c8ce15879d9b3a023839a8; CI 48112636706 iniciada, resultado pendiente al registrar. Preview 403824c intacta.

## Cierre de auditoría pública V61
Matriz Chromium 48100945366: Energy había sido cancelada durante instalación de navegador; reejecución solicitada y estado final success para los siete productos nuevos de la matriz (Data, Label, Cut, Auto, Energy, PDF, Image) y plan. Logs de Energy: 16/16. No es fallo de aplicación demostrado ni nuevo usuario. WebKit 64/64 y HTTP 69/69 permanecen como evidencias de V61/V62. Plataforma V62 48111123308 correcta.

## Próximo lote
Label de85ea0 (CI 48110444370, paquete 16190206827) e Image 0b44928 tienen candidato verificado. Antes de incluir Auto y Energy comprobar CI y artefactos de sus SHA exactos. Publicar solo en Workers de preview aislados mediante acceso autorizado; verificar manifest, bytes, HTTP/noindex/404, suites remotas y visual, actualizar registro únicamente tras resultado. No sustituir previews actuales por cambios solo de tests (PDF 5179dbc). Sin Safari físico, memoria medida o validación externa. No activar gastos ni modificar main.
