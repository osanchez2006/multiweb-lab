# Separación de compilaciones y previews — 06/12/2026

El titular comunica que ha desactivado Compilaciones de vista previa en las cinco ramas ajenas a Build del Worker heredado multiweb-lab: develop/cargo-toolkit, develop/work-toolkit, develop/multiweb-platform, review/multiweb-layout y review/multiweb-layout-with-work. Se conservan main y develop/build-toolkit; no se han eliminado ramas o Workers. Confirmación del titular, no inspección directa del panel posterior. Los checks anteriores fallidos son históricos y no se deben borrar ni interpretar como resultado de la nueva configuración.

Los Workers de Work y Cargo publicados por Codex mediante subida independiente siguen separados. La preview histórica de Work corresponde a ebd9771 según PR #4. Se añade un workflow sin secretos ni despliegue que repite suites de navegador contra las previews históricas de Build y Work, y empaqueta el commit e2d8dea de Work con noindex, manifest SHA256 y origen de código. El paquete contiene activos estáticos, no datos de usuarios ni credenciales. Retención de siete días; puede regenerarse con un nuevo workflow autorizado. No atribuir el paquete al Worker activo hasta desplegar y verificar.

Build sigue siendo la primera candidata comercial propuesta; no activar indexación, publicidad ni cambiar main. Las pruebas públicas automatizadas no son validación con usuarios externos.
