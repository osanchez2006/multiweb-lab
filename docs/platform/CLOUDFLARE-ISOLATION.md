# Separación de compilaciones y previews — 06/12/2026

El titular comunica que ha desactivado Compilaciones de vista previa en las cinco ramas ajenas a Build del Worker heredado multiweb-lab: develop/cargo-toolkit, develop/work-toolkit, develop/multiweb-platform, review/multiweb-layout y review/multiweb-layout-with-work. Se conservan main y develop/build-toolkit; no se han eliminado ramas o Workers. Confirmación del titular, no inspección directa del panel posterior. Los checks anteriores fallidos son históricos y no se deben borrar ni interpretar como resultado de la nueva configuración.

Los Workers de Work y Cargo publicados por Codex mediante subida independiente siguen separados. La preview histórica de Work corresponde a ebd9771 según PR #4. Se añade un workflow sin secretos ni despliegue que repite suites de navegador contra las previews históricas de Build y Work, y empaqueta el commit e2d8dea de Work con noindex, manifest SHA256 y origen de código. El paquete contiene activos estáticos, no datos de usuarios ni credenciales. Retención de siete días; puede regenerarse con un nuevo workflow autorizado. No atribuir el paquete al Worker activo hasta desplegar y verificar.

Build sigue siendo la primera candidata comercial propuesta; no activar indexación, publicidad ni cambiar main. Las pruebas públicas automatizadas no son validación con usuarios externos.

La primera ejecución 47685551120 confirmó Work 10/10 Chromium sobre HTTPS y paquete e2d8dea generado. Build 62/64: los dos casos de pintura habían completado cálculo y CSV pero la aserción final exigía hostname 127.0.0.1. El commit 2a4e8db compara el origen completo con baseURL y conserva la restricción contra terceros, además de habilitar una URL pública en Playwright. Se repite la suite. No se ha modificado la web funcional ni publicado el paquete.

## Pausa general de previews y nueva evidencia

El titular confirma haber desactivado el interruptor general de builds para ramas de vista previa en multiweb-lab. No se ha inspeccionado directamente la configuración posterior; comprobar si un nuevo push de plataforma genera check de Cloudflare. No cambiar main, desconectar GitHub ni borrar previews. Esta pausa también detiene futuras compilaciones automáticas de Build.

La ejecución 47685831820 completó 64/64 Chromium de Build histórico, 10/10 de Work histórico y paquete de Work e2d8dea. El artefacto [work-preview-e2d8dea](https://github.com/osanchez2006/multiweb-lab/actions/runs/47685831820/artifacts/16002597858) está disponible con retención hasta 13/12/2026 UTC. No desplegado.

El comentario automático de Cloudflare en [PR #1](https://github.com/osanchez2006/multiweb-lab/pull/1) identifica https://faca01a9-multiweb-lab.oscarsnzz2006-0ed.workers.dev/ como preview del commit 2a4e8db7fb902ab0d1af046bd4e84a34481484a0. Se actualizan el registro y las comprobaciones para exigir cabecera noindex en los tres pilotos. El resultado previo de 64/64 corresponde a 8dc5e362, no a la nueva URL. No se han modificado los Workers.

Resultado del push 5641771: seis checks propios correctos (HTTP, tres suites de navegador, paquete Work y scaffold), sin check de Workers Builds al finalizar. 31/31 rutas y 106/106 casos de Chromium entre los tres pilotos. La pausa se confirma para ese push; no implica que se hayan desplegado cambios posteriores de Work.
