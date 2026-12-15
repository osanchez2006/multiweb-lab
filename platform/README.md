# Base técnica de Multiweb

La plantilla genera una aplicación independiente de Astro y TypeScript. Incluye una calculadora funcional de ejemplo, navegación y páginas estáticas, almacenamiento local, exportación CSV y JSON, estilos de impresión, controles de publicación y pruebas. El repositorio y el Worker actuales de Build Toolkit conservan sus rutas y configuración.

## Generar un piloto

Con Node 24, copia `example.toolkit.json` y edita el nombre, `slug`, `workerName`, color, descripción y categorías. En la primera compilación puedes dejar `waste-estimator` como ejemplo operativo. Usa un directorio de destino nuevo.

```bash
node platform/scaffold.mjs platform/example.toolkit.json ../sample-toolkit
cd ../sample-toolkit
npm ci
npm run verify
npx playwright install chromium
npm run test:e2e
npm run dev
```

Sustituye la calculadora de ejemplo antes de declarar `content` como `reviewed`. Implementa el cálculo en `src/lib`, su formulario y explicación original en un componente Astro, regístralo en `src/pages/tools/[slug].astro` y añade su ficha a `toolkit.config.json`. La compilación rechaza una ficha sin implementación. Adapta las pruebas de ejemplo al producto resultante. La propiedad `language` configura el idioma del HTML. Traduce también los controles y el contenido de los componentes si la web deja de ser inglesa.

La clave de almacenamiento se deriva del `slug`, `storageSuffix` y la herramienta. Usa un slug nuevo por producto e incluye migraciones explícitas si cambias la versión del contenido guardado. El dominio y el Worker cambian de manera independiente. En la configuración publicada utiliza únicamente los datos empresariales de contacto que el titular haya aprobado para ese fin.

## Configuración de publicación

| Configuración | Vista previa | Producción autorizada |
| --- | --- | --- |
| `MULTIWEB_STAGE` | `preview` por omisión | `production` en el entorno de compilación comercial |
| `WORKERS_CI_BRANCH` | Va separada del entorno comercial | `main` |
| `origin`, `MULTIWEB_PUBLISH_ORIGIN` | Sin canónicas ni origen comercial | Deben coincidir exactamente con el origen HTTPS aprobado |
| `content`, `operator`, `contactEmail` | `demo` funciona y permanece sin indexar | Contenido `reviewed` y datos publicados del titular y contacto |
| `adsense.publisher`, `adsense.sellerVerification` | Sin `ads.txt` ni JS de anuncios | Verificación opcional con el ID real. El archivo puede existir con los anuncios apagados |
| `consent.mode` | `off` de partida | `planned` registra la decisión. La integración con un proveedor requiere revisión y código adicional |
| `wrangler.jsonc` | Worker de nombre propio, rutas comerciales no definidas y `workers_dev: false` | Adjuntar el dominio autorizado al Worker correcto después de validar la compilación |

`npm run verify` valida tipos, casos de cálculo, compilación y HTML generado. El auditor comprueba enlaces y recursos internos, títulos, descripciones, encabezados, canónicas, breadcrumbs, sitemap, robots, `ads.txt` y `noindex`. Playwright comprueba escritorio, móvil, axe, descargas y recuperación ante una copia incompatible. El flujo GitHub Actions generado se ejecuta en PR y manualmente con permisos de lectura, `npm ci`, pruebas, auditoría de dependencias y Wrangler dry-run. Para probar una nueva web sin afectar producción, conecta únicamente su Worker y revisa cómo su rama de desarrollo se asigna a una [Cloudflare Worker Preview](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/).

El registro y el estado mensual se consultan localmente.

```bash
node platform/report.mjs
node platform/economics.mjs platform/month.example.json
node --test platform/tests/*.test.mjs
```

[Decisión de arquitectura](../docs/platform/ARCHITECTURE.md) · [Preparación comercial](../docs/platform/LAUNCH.md) · [Protocolo con usuarios](../docs/platform/USER-TESTING.md) · [Seguimiento económico](../docs/platform/ECONOMICS.md) · [Anexo para V49](../docs/platform/V49-ADDENDUM.md)
