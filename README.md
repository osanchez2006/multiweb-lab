# Multiweb Lab · Build Toolkit

Build Toolkit es la primera web de Multiweb. El sitio está en inglés y ofrece estimadores gratuitos de materiales con unidades métricas e imperiales de EE. UU. Las cantidades, los precios y las listas de compra se procesan en el navegador.

| Calculadora | Entradas y resultado |
| --- | --- |
| Pintura · `/calculators/paint/` | Perímetro, altura, huecos, manos y rendimiento por mano. Calcula la pintura necesaria y el número de botes. |
| Suelos · `/calculators/flooring/` | Superficie neta, rendimiento por caja y base aislante opcional. Calcula cajas de suelo y rollos de base. |
| Baldosas · `/calculators/tile/` | Superficie neta, dimensiones reales de la pieza y piezas por caja. Calcula las piezas necesarias y las compradas. |
| Hormigón · `/calculators/concrete/` | Volumen de losas iguales y compra a granel o en sacos según el rendimiento mezclado. |
| Adoquines · `/calculators/pavers/` | Superficie, módulo con juntas opcionales y compra por unidad o paquete. |
| Ladrillo · `/calculators/brick/` | Una hoja en aparejo a soga, huecos, junta, piezas y paquetes. |
| Grava · `/calculators/gravel/` | Volumen, masa según densidad aportada y compra a granel o por sacos. |
| Papel pintado · `/calculators/wallpaper/` | Tiras completas con margen de corte, coincidencia libre o recta y rollos. |

Los cálculos distinguen la necesidad medida de la compra. Hay 12 monedas y el selector no aplica tipos de cambio. Los precios pueden expresarse por envase o por volumen o peso, según el modo de compra. Se excluyen los costes que no se hayan introducido. El CSV usa UTF-8 con BOM, comas como separador y punto decimal.

`/projects/` guarda mediciones, zonas, notas y listas de compra en el navegador. Permite editar y recuperar estimaciones, importar o exportar JSON, filtrar materiales, registrar compras e imprimir o exportar CSV. El listado agrupa referencias explícitas y envases compatibles, conservando subtotales por moneda y señalando los importes pendientes. Las copias JSON permiten trasladar el proyecto entre dispositivos.

Consulta las [fórmulas](docs/CALCULATIONS.md), la [arquitectura](docs/ARCHITECTURE.md), la [hoja de ruta](docs/ROADMAP.md) y los [requisitos de lanzamiento](docs/RELEASE-CHECKLIST.md).

La [auditoría V3.1](docs/V3.1-AUDIT.md) registra el proyecto de referencia, las correcciones y las decisiones pendientes. La [guía de traslado](docs/ARCHITECTURE.md#trasladar-un-proyecto-a-otro-dominio) explica cómo llevar los proyectos desde la vista previa a un dominio diferente.

## Desarrollo y comprobaciones

Utiliza Node.js 24 y el archivo de bloqueo de npm.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

`npm test` comprueba fórmulas, redondeo, unidades, costes, CSV, geometría, persistencia, importación y consolidación. Playwright prueba el sitio compilado en Chromium con perfiles de escritorio y móvil. Cubre teclado, estados de formulario, esquemas, búsqueda, HTML sin JavaScript, guardado y edición, recuperación, exportaciones, lista global y accesibilidad automatizada con axe.

### Línea base de la primera entrega

- 10 pruebas unitarias y 24 pruebas de navegador. Las comprobaciones de axe no detectaron infracciones en las seis páginas de contenido de escritorio y móvil.
- Validación de tipos, compilación estática y empaquetado con `wrangler deploy --dry-run` satisfactorios. `npm audit` no encontró vulnerabilidades conocidas.
- Verificadas las seis URL canónicas, el sitemap y `robots.txt` con un origen de prueba. Verificado `noindex` en la rama de desarrollo y en la página 404.

### Validación de V3

- 30 pruebas unitarias y 54 pruebas de Chromium aprobadas. Se reutilizó la instalación existente del lockfile con Node.js 24.
- `astro check` comprobó 53 archivos sin diagnósticos. El build generó 15 páginas y `npm audit` no encontró vulnerabilidades conocidas.
- El empaquetado local `wrangler deploy --dry-run` leyó 42 archivos estáticos y no ejecutó un despliegue. En Windows se aisló la configuración de Wrangler dentro del espacio de trabajo.
- El build de prueba de producción verificó canónicas y Open Graph en 13 páginas, sitemap y datos de navegación. El build de la rama de desarrollo mantuvo `noindex` aun con `SITE_URL` configurada. La prueba de preview confirmó que no se genera `ads.txt`.

## Identidad visual

El símbolo y el favicon representan una escuadra con marcas de medición. [`ToolkitIcon.astro`](src/components/ToolkitIcon.astro) contiene doce dibujos en una retícula de 24 unidades. El directorio muestra las herramientas disponibles en el catálogo, junto con su icono.

La interfaz usa subconjuntos Latin1 WOFF2 de los paquetes oficiales IBM Plex Sans 2.0.0 e IBM Plex Mono 2.5.0. Se sirven desde [`public/fonts/`](public/fonts/) junto con la [licencia OFL](public/fonts/OFL-IBM-Plex.txt). [Distribución oficial de IBM Plex](https://github.com/IBM/plex)

[`RoomSketch.astro`](src/components/RoomSketch.astro) presenta una vista esquemática de las dimensiones. Pintura muestra la planta y la altura de pared, suelos ilustra juntas escalonadas y baldosas adapta la retícula al tamaño de la pieza. Las cotas cambian al editar las medidas y conservan la selección de unidades. La geometría está acotada para mantener visible el esquema con proporciones extremas. El formulario sigue calculando el presupuesto y la lista de compra al pulsar `Update estimate`.

La revisión visual de V2 pasó 14 pruebas unitarias y 30 pruebas de Chromium. Su módulo de cálculo y diagramas pesaba 4,5 KiB comprimido con gzip. En V3 el directorio conserva todos los enlaces en HTML y usa JavaScript para buscar y filtrar. Los tres archivos WOFF2 pesan unos 60 KiB en total.

## Arquitectura

- [`src/lib/`](src/lib/) contiene los campos, conversiones, fórmulas, persistencia y exportaciones. Las fórmulas trabajan con metros, m², litros de pintura, m³ de materiales a granel y kg. El formulario conserva los valores canónicos al cambiar de unidad.
- [`src/content/catalog.ts`](src/content/catalog.ts) contiene textos, supuestos y ejemplos por herramienta. El diseño Astro genera una página HTML independiente por calculadora, con navegación interna y contenido accesible a buscadores.
- [`src/components/Calculator.astro`](src/components/Calculator.astro) reutiliza el formulario, la lista de compra y el comportamiento en el navegador. Una calculadora nueva añade su tipo y sus campos, una fórmula, contenido y casos de prueba. Para otra web de la cartera, este patrón permite generar una compilación y una URL canónica propias.
- La portada, el método y la página de privacidad funcionan como HTML. Las calculadoras cargan un módulo TypeScript compilado y comparten la hoja de estilos. No hay servidor de aplicación, base de datos, fuentes remotas, analítica ni anuncios.

## Cloudflare Workers

El proyecto utiliza el Worker existente `multiweb-lab`, con fecha de compatibilidad `2026-12-01`. [`wrangler.jsonc`](wrangler.jsonc) sirve `dist/` como archivos estáticos y habilita la página 404. La comprobación de empaquetado local es `npx wrangler deploy --dry-run`.

Para Workers Builds, verifica que el directorio raíz sea el repositorio y que la orden de compilación sea `npm run build`. Mantén las órdenes de despliegue y preview de la integración existente. La configuración de Workers Builds vive en Cloudflare y es distinta de la compilación local configurada en Wrangler. Revisa el preview, la respuesta 404 y la rama de producción antes de integrar los cambios. [Configuración de Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Activos estáticos](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)

Workers Builds usa `npx wrangler preview` para la rama de desarrollo. Este comando requiere el bloque `previews` de Wrangler. El bloque está vacío porque Build Toolkit sirve archivos estáticos y no necesita recursos de Cloudflare específicos de la vista previa. [Configuración de Workers Previews](https://developers.cloudflare.com/workers/previews/configuration/#wrangler-configuration-file)

## Indexación y monetización

El build genera páginas con `noindex` mientras no haya un origen HTTPS en `SITE_URL`. Al configurar ese valor para producción se generan las URL canónicas, las etiquetas sociales y el sitemap anunciado en `robots.txt`. Cloudflare Workers Builds conserva `noindex` en ramas distintas de `main`, incluso si reciben la variable. Una URL real se confirma antes de solicitar indexación.

La configuración publicitaria está desactivada. Requiere aprobación del sitio en AdSense, autorización explícita en producción, los identificadores reales y una integración de consentimiento revisada. Los espacios reservados, la carga del proveedor y `ads.txt` se condicionan según la [lista de lanzamiento](docs/RELEASE-CHECKLIST.md). [Gestión de sitios en AdSense](https://support.google.com/adsense/answer/12131223) · [Guía de ads.txt](https://support.google.com/adsense/answer/12171612) · [Gestión del consentimiento](https://support.google.com/adsense/answer/7670013)

Para evaluar la cartera, registra por sitio las páginas vistas, el RPM, el ingreso neto y el coste operativo. El beneficio se calcula para el conjunto de la cartera restando los costes a sus ingresos.
