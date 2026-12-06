# Cargo Toolkit V1.1

Cargo Toolkit reúne calculadoras de volumen, peso facturable y capacidad geométrica de palés con un planificador de envíos. El sitio funciona en inglés. Cada navegador conserva hasta 24 envíos, con un máximo conjunto de 1 MiB. Las copias JSON permiten trasladar envíos entre orígenes o navegadores.

## Herramientas y recorrido

| Ruta | Uso |
| --- | --- |
| `/tools/cbm/` | Volumen de una caja o un grupo de cajas en m³ y ft³. Cubre también las búsquedas de volumen de envío y de caja. |
| `/tools/dimensional-weight/` | Peso real, volumétrico y facturable, con unidades y supuestos editables. |
| `/tools/pallet/` | Cajas por capa, capas, capacidad y palés necesarios para una referencia. |
| `/shipment/` | Cajas y SKU editables y duplicables, desglose por línea, dos perfiles de tarifa, cálculo de palé de una línea, guardado, CSV, JSON e impresión. |

Una calculadora puede pasar una caja al planificador de la misma pestaña. **New shipment** abre un borrador y **Calculate and save** guarda el envío válido. Selecciona un envío guardado para abrirlo, duplicarlo o eliminarlo con confirmación. Las acciones que sustituyen el borrador piden confirmación si hay cambios pendientes. **Export item CSV** conserva los datos y totales por línea. **Download JSON** conserva los perfiles de tarifa y **Restore JSON backup** añade una copia como envío independiente. La vista de impresión muestra el resultado y, si se ha calculado, el palé.

## Fórmulas y límites

- **Volumen real**. Convierte a metros, calcula `L × W × H` por caja y multiplica por la cantidad. Suma el volumen de cada línea. Un pie cúbico equivale a `0,028316846592 m³` y una libra a `0,45359237 kg`.
- **Peso volumétrico**. Convierte las tres dimensiones a centímetros o pulgadas. Si se selecciona redondeo de lados, redondea cada dimensión hacia arriba antes de multiplicar. Divide el resultado entre el divisor proporcionado en `cm³/kg` o `in³/lb`. Los valores iniciales de 5.000 y 139 son ejemplos editables.
- **Peso facturable**. El modo por caja redondea hacia arriba el mayor peso de cada caja al incremento indicado antes de multiplicar por su cantidad. El modo por envío compara los dos pesos agregados y redondea el mayor una sola vez. Un incremento de cero conserva el peso calculado.
- **Presupuesto**. Suma la tarifa introducida por unidad de peso facturable multiplicada por dicho peso y el importe fijo de cada perfil. Los perfiles se comparan en una moneda elegida por el usuario. Los tipos de cambio, las cotizaciones en directo, los recargos y la fiscalidad quedan fuera del cálculo.
- **Palé**. Evalúa dos cuadrículas uniformes con cajas verticales giradas 0° o 90° sobre la base. Divide la altura útil, incluida la resta de la plataforma, por la altura de la caja y conserva las capas completas. Si se introduce un límite de carga útil, limita las cajas con el peso por caja. La figura representa una capa estimada de un SKU. Para una operación real se deben evaluar patrones mixtos, voladizos, reparto de carga, sujeción, estabilidad, holguras y condiciones del transportista. La clasificación normativa de mercancías queda fuera de esta edición.

El ejemplo de envío tiene cinco cajas, 0,2736 m³ y 31 kg brutos. El primer perfil calcula 67 kg facturables y USD 118,55 con el incremento y la tarifa del ejemplo. Un palé cuadrado de 120 cm y 140 cm de altura útil admite seis cajas de 60 × 40 × 35 cm por capa, cuatro capas y 24 cajas antes de limitar el peso.

## Arquitectura, datos y despliegue

- Astro genera HTML estático. Los módulos de interfaz se sirven únicamente donde se utilizan. TypeScript separa las fórmulas, los controles de presentación y la importación/exportación.
- Cada origen mantiene sus envíos en `localStorage` y la selección y el traspaso de una caja en `sessionStorage`. La colección V2 reutiliza la clave histórica. Un envío V1 válido aparece automáticamente y se migra al primer guardado correcto. Se conservan el formato CSV y el respaldo JSON V1 por envío. Los archivos se limitan a 256 KiB y cada envío admite hasta 100 líneas. Una importación inválida conserva el borrador y los envíos guardados. Las cadenas de CSV conservan el texto y escapan prefijos de fórmulas ASCII y equivalentes NFKC.
- Al escribir se vuelve a comparar la colección almacenada con la versión leída por la pestaña. Web Locks serializa las escrituras de Cargo dentro del mismo origen cuando está disponible. Sin esa API, la aplicación comprueba el contenido justo antes y después de escribir. Esa degradación detecta cambios observados y conserva la exportación del borrador, con una carrera residual entre escrituras estrictamente simultáneas. Si otra pestaña modifica la colección, aparece **Reload saved shipments**. El contenido almacenado ilegible se puede descargar en bruto y solo se elimina tras un borrado explícito. [Especificación Web Locks](https://www.w3.org/TR/web-locks/)
- Cloudflare tiene una configuración de Worker dedicada en `wrangler.jsonc`. El artefacto `dist/` añade `X-Robots-Tag: noindex, nofollow` y meta `robots` en preview. La cabecera está pensada para el Worker; el servidor local de Astro permite verificar el archivo generado y el meta. Las previews carecen de canónicas e inventario indexable en el sitemap.
- Para una publicación aprobada, `CARGO_INDEXABLE=true`, `WORKERS_CI_BRANCH=main`, `CARGO_CONTENT_REVIEWED=true`, `CARGO_SITE_URL` y `CARGO_PUBLISH_ORIGIN` deben identificar el mismo origen HTTPS comercial sin barra final. Se requieren `CARGO_OWNER` y `CARGO_CONTACT` válidos y autorizados. Si falta la rama o es una rama de desarrollo, se mantiene el modo preview; no se publican datos del titular en preview. V1 prescinde de scripts de AdSense, analítica y APIs comerciales. La decisión de monetización y su revisión documental quedan para la fase comercial.

## Competencia y oportunidad

Revisión de páginas de producto del 5 de diciembre de 2026. La oferta pública documentada permite comparar funcionalidad. La ejecución completa de sus funciones, accesibilidad y rendimiento queda fuera de esta revisión. [Guía de peso facturable de DHL Global Forwarding](https://www.dhl.com/gb-en/home/global-forwarding/freight-forwarding-education-center/calculating-chargeable-weights.html)

| Servicio | Oferta publicada | Decisión para Cargo Toolkit |
| --- | --- | --- |
| Freightos | Calculadora CBM métrica/imperial, consolidación de medidas, conversión y herramientas asociadas a cotizaciones. | Los perfiles de Cargo trabajan con tarifas aportadas por el usuario y mantienen el cálculo disponible sin cotizar ni realizar reservas. [Calculadora CBM de Freightos](https://www.freightos.com/freight-resources/cubic-meter-calculator-cbm-shipping-free/) |
| PackMetric | Suite conectada de embalaje y expedición, con transferencia de medidas, documentación y comparación de costes. | El flujo conectado ya existe en el mercado. Esta edición acota el recorrido a edición por SKU, comparación de reglas de facturación y exportación desde una sola pantalla. [Herramientas de PackMetric](https://www.packmetric.org/en/) |
| CargoFormula | Calculadoras especializadas, dos bases para peso facturable, cuadrículas de palé con más patrones y planificación de contenedores. | Cargo Toolkit incorpora incrementos configurables y perfiles comparables de una misma expedición. Limita intencionadamente el palé a dos cuadrículas y aplaza la optimización de contenedores. [Metodología de CargoFormula](https://cargoformula.com/methodology/) |

Las estimaciones iniciales de búsquedas y pujas pertenecen al estudio facilitado por Multiweb. El dato de puja de CBM es atípico. Las pujas de Google Ads miden competencia por publicidad de búsqueda. La validación con usuarios y los ingresos de AdSense se evaluarán con sus propios datos.

## Verificación local

```sh
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npx wrangler deploy --dry-run
npm audit
```

Instala Node 24, compila antes de Playwright y usa `CARGO_TEST_PORT` para elegir un puerto aislado. Define `CARGO_PREVIEW_TEST_ORIGIN` para ejecutar la misma suite en una preview pública. `node tests/profile-preview.mjs <origen>` toma tres muestras nuevas en móvil simulado, con 150 ms de latencia, 1,6 Mb/s de bajada y CPU limitada 4×. Registra LCP, CLS, transferencia y respuesta visual de la acción de ejemplo. Sirve `dist/` o aporta el origen público para reproducirlo.
