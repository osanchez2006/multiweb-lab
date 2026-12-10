# Arquitectura de Build Prep Kit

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

La lectura valida límites, identificadores únicos, vínculos a zonas, versiones y entradas compatibles con cada calculadora. Los cambios se aplican sobre una lectura reciente. Se vuelve a comparar el documento justo antes de grabar y se rechazan ediciones de estimaciones o materiales que quedaron obsoletas en otra pestaña. Los eventos de almacenamiento actualizan la vista. `localStorage` carece de una transacción de comparación y escritura entre pestañas, de modo que dos escrituras estrictamente simultáneas aún pueden competir. Una importación con el mismo identificador se copia con nuevos UUID. Las copias excedidas, incompatibles o corruptas conservan los datos existentes. Los límites son 40 proyectos, 50 zonas y 120 estimaciones por proyecto, 100 materiales manuales, 1 MB por copia importada y 2 MB para el documento local.

La marca de compra guarda la cantidad confirmada. Si cambia la cantidad o la referencia, la línea pasa a pendiente y pide revisión. Los precios sobrescritos se mantienen si solo cambia la cantidad y se anulan si cambia el producto, la unidad de compra o la moneda, salvo que se introduzca un nuevo valor explícitamente. Cambiar solo la moneda conserva la marca física. El precio introducido en la calculadora conserva el comportamiento del selector de moneda de V3, sin conversión de divisas. Las marcas V3 que carecen de cantidad confirmada se conservan en el archivo y piden revisión en la vista. Los campos nuevos son opcionales en la versión 1.

### Trasladar un proyecto a otro dominio

1. Abre el mismo origen HTTPS en el que creaste el proyecto. El dominio fijo de una compilación y el alias de la rama son orígenes diferentes y pueden tener proyectos distintos.
2. Ve a **My Projects**, abre el proyecto y pulsa **Export project JSON**. Repite el paso por cada proyecto. Guarda las copias como archivos de trabajo, ya que pueden contener precios, medidas y notas privadas.
3. En el dominio comercial, abre **My Projects** y pulsa **Import JSON backup**. Comprueba los nombres, las habitaciones, las mediciones y la lista de compra antes de retirar la copia del navegador anterior. El CSV sirve para compras y hojas de cálculo.
4. Si el navegador no puede leer los datos originales, **Download stored recovery data** descarga el documento tal como está almacenado. Conserva el archivo para recuperar el contenido antes de limpiar datos del sitio. Ese documento de recuperación puede contener varios proyectos o JSON dañado y no es una copia individual importable.

La cantidad de un grupo se suma sobre envases ya redondeados. La clave exige una referencia de producto explícita, tipo, medida, envase, especificación física cuando procede y moneda. Un material manual es una línea independiente. Los costes conocidos se suman en unidades monetarias menores y se presentan por moneda junto a un recuento de líneas sin precio. Los datos recuperados de JSON se introducen en el DOM como texto. El CSV escapa separadores, comillas y prefijos de fórmulas ASCII o de ancho completo. Al editar y volver a guardar un CSV en una hoja de cálculo conviene importar los campos de texto como texto, porque el programa puede eliminar los escapes. [OWASP sobre inyección CSV](https://community.owasp.org/attacks/CSV_Injection)

## Reutilización en Multiweb

El patrón de campos parametrizados, validación, conversión, presentación y HTML estático se puede reutilizar en Work Toolkit y Cargo Toolkit. La exportación, el control del almacenamiento y los componentes accesibles tienen una separación útil para extraerlos cuando una segunda aplicación los necesite. Cada web debe definir sus propias fórmulas, claves de almacenamiento, contenido, canónicas y parámetros comerciales. Por ahora se mantiene una aplicación y un flujo de pruebas y compilación.
