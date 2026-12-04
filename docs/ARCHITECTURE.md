# Arquitectura de Build Toolkit

Astro genera HTML con los resultados de ejemplo, texto por herramienta, enlaces y esquemas. Cloudflare sirve esos archivos con la configuración existente de Workers Static Assets. Las calculadoras, My Projects y el filtro del directorio usan TypeScript en el navegador. Los datos de usuario permanecen en el dispositivo y las rutas de edición solo incluyen identificadores en el fragmento.

| Responsabilidad | Código |
| --- | --- |
| Campos, límites, unidades y monedas | [tools.ts](../src/lib/tools.ts), [units.ts](../src/lib/units.ts) |
| Fórmulas, validación y redondeo | [material-models.ts](../src/lib/material-models.ts), [quantities.ts](../src/lib/quantities.ts), [estimate.ts](../src/lib/estimate.ts) |
| Texto, navegación y diagramas | [catalog.ts](../src/content/catalog.ts), [directory.ts](../src/content/directory.ts), [sketch.ts](../src/lib/sketch.ts) |
| Persistencia e importación | [projects.ts](../src/lib/projects.ts) |
| Compra y exportación | [shopping.ts](../src/lib/shopping.ts), [csv.ts](../src/lib/csv.ts), [download.ts](../src/lib/download.ts) |
| Condiciones comerciales | [commercial.ts](../src/lib/commercial.ts), [AdSlot.astro](../src/components/AdSlot.astro) |

## Proyectos

El documento local `build-toolkit.projects` tiene versión 1 y una colección de proyectos. Cada proyecto incluye UUID, fechas UTC, preferencias de moneda y unidades, notas, zonas, estimaciones con sus entradas canónicas, materiales manuales y anotaciones de compra. Una copia de seguridad tiene una sola propiedad `project` además de `version`. Una copia v1 sin campos de compra los recupera como listas vacías.

La lectura valida límites, identificadores únicos, vínculos a zonas, versiones y entradas compatibles con cada calculadora. Los cambios se aplican sobre una lectura reciente y se validan antes de escribir en una operación. Los cambios de otras pestañas actualizan la vista. Dos escrituras exactamente simultáneas pueden quedar en el orden que determine el navegador. El estado comprado y las anotaciones se vinculan al tipo y tamaño del envase y se descartan al cambiar esas características o eliminar la estimación. Una importación con el mismo identificador se copia con nuevos UUID. Las copias excedidas, incompatibles o corruptas no sobrescriben los datos existentes. Los límites son 40 proyectos, 50 zonas y 120 estimaciones por proyecto, 100 materiales manuales, 1 MB por copia importada y 2 MB para el documento local.

La cantidad de un grupo se suma sobre envases ya redondeados. La clave exige una referencia de producto explícita, tipo, medida, envase, especificación física cuando procede y moneda. Un material manual es una línea independiente. Los costes conocidos se suman en unidades monetarias menores y se presentan por moneda junto a un recuento de líneas sin precio. Los datos recuperados de JSON se introducen en el DOM como texto y las exportaciones CSV protegen las celdas que podrían interpretarse como fórmulas.

## Reutilización en Multiweb

El patrón de campos parametrizados, validación, conversión, presentación y HTML estático se puede reutilizar en Work Toolkit y Cargo Toolkit. La exportación, el control del almacenamiento y los componentes accesibles tienen una separación útil para extraerlos cuando una segunda aplicación los necesite. Cada web debe definir sus propias fórmulas, claves de almacenamiento, contenido, canónicas y parámetros comerciales. Por ahora se mantiene una aplicación y un flujo de pruebas y compilación.
