# Build Toolkit V4

## Comparación competitiva

Consulta del 4 de diciembre de 2026. La comparación recoge textos y controles visibles en las páginas oficiales consultadas. Las funciones descritas en esas páginas se atribuyen a sus proveedores. La revisión de terceros cubre el formulario, el contenido y algunas salidas públicas. Quedan fuera las pruebas móviles instrumentadas, los planes de pago, el inventario de formatos de exportación y la medición de publicidad.

| Producto | Evidencia y alcance | Decisión para Build |
| --- | --- | --- |
| Inch Calculator | La calculadora de pintura muestra modos por pared, habitación o área, deducción por puertas y ventanas, y pintura y imprimación por separado. Su contenido incluye cobertura, redondeo y una tabla para tamaños de habitación. Ofrece compartir un resultado. [Pintura](https://www.inchcalculator.com/paint-calculator/) | Mantener el modelo de habitación con rendimiento editable y explicitar cómo llevar medidas y cantidades al proyecto local. |
| Omni Calculator | El formulario de suelo agrupa medidas, merma y coste por superficie. Se observan compartir resultado, FAQ, enlaces a herramientas relacionadas e invitación a crear calculadoras para negocios. Esa invitación no acredita ingresos. [Suelos](https://www.omnicalculator.com/construction/flooring) | Conservar el coste por caja y la cantidad redondeada de compra junto con la medición, y mostrar claramente el coste pendiente por moneda. |
| Calculator.net | El formulario de baldosas admite superficie o dimensiones, juntas, caja y precio. La interfaz incluye explicación gráfica de la junta y una salida de validación visible con datos incompletos. [Baldosas](https://www.calculator.net/tile-calculator.html) | Mantener visibles los supuestos de cálculo. La cantidad de baldosas de Build usa superficie y merma. Para juntas y patrones de baldosas sigue siendo necesario medir con un plano o consultar al proveedor. |
| BuildPlot | El directorio y el planificador publican geometría, comparación de patrones y distinción entre cortes y stock extra. La documentación de privacidad describe cálculo local y codificación del proyecto en el fragmento de URL. [Planificador](https://buildplot.tools/pavers/layout-planner) · [Privacidad](https://buildplot.tools/privacy) | Priorizar planificación de compra por habitaciones y copias explícitas de proyecto. Dejar los planos para una decisión posterior basada en pruebas con usuarios. |

El seguimiento por cantidad, el filtro que recalcula el coste pendiente y la copia de habitaciones amplían el flujo que ya conectaba las ocho calculadoras. Cada navegador conserva los proyectos de su propio origen. Los presupuestos de la lista usan los precios introducidos por el usuario y el coste real pagado queda fuera de esta versión.

## Compras y compatibilidad

- **Record purchase** guarda cuánto se ha comprado en una línea. El filtro **Pending only** recalcula cada línea usando la cantidad pendiente y el precio registrado. Por ejemplo, de 10 cajas a 25 EUR, comprar 4 deja 6 cajas pendientes por 150 EUR. Si el mismo presupuesto sube a 12 cajas, quedan 8 por 200 EUR.
- La cantidad explícita se conserva cuando solo cambia la necesidad del mismo material. Puede superar la necesidad tras recortar el proyecto. El resto se mantiene en cero y el exceso sigue visible. Las marcas binarias de V3 y V3.1 mantienen su regla de revisión si cambia la cantidad.
- La agrupación exige una referencia de proveedor, formato, moneda y precio efectivo compatibles. Si el usuario cambia de referencia o de unidad de compra se invalida el seguimiento anterior. Los materiales manuales conservan líneas separadas.
- La copia de habitación asigna nuevos identificadores a sus estimaciones y materiales manuales, copia las referencias y precios compatibles y empieza las compras desde cero. El límite por proyecto es de 50 habitaciones, 120 estimaciones y 100 materiales manuales.
- Se mantiene el formato de copia JSON de versión 1. Los CSV conservan las primeras diez columnas y añaden cantidades compradas, cantidades pendientes y precio por unidad al final. Los campos se presentan en las unidades seleccionadas, con subtotales separados por moneda. La impresión respeta zona y estado.

## Auditoría de rutas y fórmulas

| Ruta | Intención y evidencia de contenido |
| --- | --- |
| `/` | Elegir herramienta por material o volver a un proyecto. Directorio, filtros y enlaces a las ocho calculadoras. |
| `/calculators/paint/` | Pasar de superficie neta y manos de pintura a litros o galones y botes enteros. |
| `/calculators/flooring/` | Convertir área neta, merma y rendimiento comercial en cajas y opcionalmente rollos de base. |
| `/calculators/tile/` | Diferenciar baldosas estimadas y cajas completas. Se explican las limitaciones de colocación. |
| `/calculators/concrete/` | Comparar el volumen comercial a granel con sacos, según el rendimiento mezclado declarado. |
| `/calculators/pavers/` | Estimar unidades con cara, junta, merma y formato de compra. |
| `/calculators/brick/` | Estimar unidades para una cara rectangular, con junta y paquetes. |
| `/calculators/gravel/` | Estimar volumen y, si se declara densidad, masa. Compra por volumen, masa o sacos. |
| `/calculators/wallpaper/` | Calcular tiras enteras, recortes y repetición recta de patrón por rollo. |
| `/projects/` | Gestionar estimaciones y compras del navegador. La ruta es utilitaria y queda fuera del sitemap de producción. |
| `/how-it-works/` | Explicar medición, merma, precios, compras y exportaciones. |
| `/about/` | Explicar el propósito y el alcance de Build Toolkit. |
| `/privacy/` | Describir almacenamiento del navegador y tratamiento previsto de publicidad. |
| `/limitations/` | Explicar los límites de la planificación y cuándo comprobar el producto o consultar a un profesional. |

Las fórmulas, ejemplos y supuestos siguen en [CALCULATIONS.md](CALCULATIONS.md). La auditoría de las 14 rutas comprobó título, descripción, un H1, noindex, ausencia de canónicas y desbordamiento en móvil. Axe cubrió páginas representativas y el diálogo de compra. El build simulado con un dominio de ejemplo comprobó 13 canónicas y URLs Open Graph, 13 entradas en el sitemap y ocho migas estructuradas. La página de proyectos y la 404 conservan noindex.

## Resultados de verificación

- Instalación limpia desde el lockfile, Astro sin errores ni avisos, 44 pruebas unitarias, 64 pruebas de Chromium en escritorio y móvil, 15 páginas compiladas y cero vulnerabilidades conocidas en npm audit. Wrangler leyó 42 activos en modo de simulación.
- La vista previa pública devolvió HTTP 200 y noindex en las 14 páginas. `/ads.txt` devolvió 404 y el HTML carecía de las integraciones publicitarias. Las pruebas de navegador bloquearon y contabilizaron las peticiones a terceros. El recuento fue cero.
- Se reprodujo el caso de tres habitaciones de V3.1. Las pruebas nuevas cubren introducir una compra parcial, recargar, duplicar la habitación, filtrar el coste pendiente, imprimir, restaurar una copia JSON y rechazar un formulario de compra obsoleto o una cantidad incompatible.

### Rendimiento de laboratorio

Chromium en Windows con emulación Pixel 7 a 390 × 844, 1,6 Mbps de bajada, 0,75 Mbps de subida, 150 ms de latencia configurada y CPU limitada 4×. Tres contextos limpios por ruta, usando el build local. LCP, carga, transferencia y respuesta al clic son medianas. CLS es el máximo observado durante la carga. La interacción mide desde el clic hasta dos ciclos de renderizado y sirve como aproximación en laboratorio.

| Ruta | LCP | CLS | Carga | Archivos JavaScript | Transferencia total | Clic |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Portada | 516 ms | 0 | 916 ms | 0 B | 52.101 B | — |
| Proyectos | 548 ms | 0 | 1.002 ms | 14.629 B | 67.139 B | 23 ms |
| Ocho calculadoras | 632–724 ms | ≤ 0,00022 | 1.199–1.318 ms | 14.179 B por página | 85.977–86.265 B | 8–34 ms |

Se comprobó la ausencia de desplazamiento horizontal y solicitudes a terceros en las diez rutas medidas. El recuento de JavaScript corresponde a archivos `.js` transferidos. La portada contiene JavaScript integrado en el HTML. Para repetir la medición, ejecutar `npm run build`, servir con `npm run preview -- --port 4351` y lanzar `node tests/performance/mobile.mjs http://127.0.0.1:4351`. Falta contrastar estas mediciones con datos de campo.

La [lista de lanzamiento](RELEASE-CHECKLIST.md) cubre el dominio, Search Console, privacidad, ads.txt, CMP y el proceso de activación tras autorización. Se propone medir rendimiento y uso después de las primeras pruebas con personas. Quedan pendientes el dominio y los datos comerciales que debe confirmar el titular, los ensayos con usuarios, la medición real de campo, la monetización y su validación económica.
