# Ensayo de tres aplicaciones aisladas

El ensayo de la rama `review/multiweb-layout-with-work` continúa la revisión inicial del monorepositorio. Conserva los árboles Git de los productos en raíces distintas y prueba un filtro de verificación por aplicación. El ensayo usa builds de vista previa y Wrangler en modo `--dry-run`. [Ensayo inicial](LAYOUT-REHEARSAL.md) · [Run inicial de dos aplicaciones](https://github.com/osanchez2006/multiweb-lab/actions/runs/47527222803)

## Fuentes de los árboles

| Aplicación | Directorio | Commit de origen | Worker declarado |
| --- | --- | --- | --- |
| Build | `apps/build-toolkit/` | `a745ffc13323d254b913b1da733fca9e402e2a9d` | `multiweb-lab` |
| Cargo | `apps/cargo-toolkit/` | `e061c85f27620deffdc3a86c5c35d702d7a863bc` | `multiweb-cargo-toolkit` |
| Work | `apps/work-toolkit/` | `ebd9771580bd5740847a072371ee468d6127c93b` | `multiweb-work-toolkit` |

`platform/` usa el árbol de `ca8cb941ab79a1e5fc99884bb8147e53b86f7c4f`. El hash de árbol bajo `apps/<producto>` coincide con la raíz del commit de origen. Cada aplicación conserva su `package.json`, lockfile, Astro, Playwright, nombre de Worker y configuración independiente. El historial de cada producto permanece en sus ramas originales.

## Verificación y selección

El workflow raíz calcula el alcance con `git diff` entre el estado anterior y el que se comprueba. Una edición de una aplicación alcanza esa aplicación. Los cambios de plantilla alcanzan el generador y su aplicación de ejemplo. Una edición exclusivamente documental omite las suites completas. Los cambios del selector, la matriz o una comparación sin punto de partida verificable recorren los tres productos y el ejemplo. Los lockfiles y cachés de npm están separados por aplicación. [Sintaxis de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)

Cada aplicación instala desde el lockfile, comprueba los tipos, corre las unitarias, compila, prueba Chromium, consulta la auditoría npm y empaqueta en dry-run. El ejemplo de la plantilla también ejecuta su auditor de HTML. Las rutas pueden simularse con `node scripts/layout-scope.mjs <base> <head>` y sus casos con `node --test scripts/layout-scope.test.mjs`.

## Aislamiento y reversión

Cada aplicación dispone de una raíz, un Worker y un origen previstos. Los navegadores separan `localStorage` e IndexedDB por origen. Usa distintas URLs de preview al validar proyectos reales y conserva los respaldos JSON para transferencias deliberadas. En una conexión posterior, fija en cada Worker el directorio raíz de la aplicación, la propia rama de publicación, los filtros sobre `apps/<producto>/*` y los secretos específicos. Confirma los filtros y el comando de preview en Cloudflare con ramas aisladas antes de abordar conexiones comerciales. [Configuración de Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [Build watch paths](https://developers.cloudflare.com/workers/ci-cd/builds/build-watch-paths/)

Para probar una reversión en revisión, restaura únicamente `apps/<producto>/` desde el snapshot anterior, compara los árboles de sus hermanos y repite la verificación de la aplicación seleccionada. Registra el commit de Git que corresponde a cada versión de Worker. Un rollback real revisa dominio, versión, migración de datos y comprobaciones públicas del producto antes de la acción autorizada. [Versiones y rollback en Workers](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

El índice temporal de prueba restauró el árbol exacto de Work de b8aed7d, ya reconstruido con tipos, 34 unitarias, 11 páginas y 29 activos en dry-run. Los árboles de Build, Cargo y platform conservaron sus hashes. El selector pidió únicamente la verificación de Work. El checkout del ensayo conservó su snapshot actualizado.

## Decisión técnica

| Criterio | Monorepositorio con raíces separadas | Repositorios independientes con plantilla |
| --- | --- | --- |
| Mantenimiento | Un lugar para herramientas, políticas y cambios coordinados. Hay que mantener el selector | Cambios locales simples. La propagación requiere versiones y PR por repositorio |
| CI y coste | El filtro limita instalaciones, navegadores y empaquetado al alcance del cambio | La raíz de cada repositorio delimita el alcance de forma natural. Hay workflows duplicados |
| Infraestructura | Un Worker y un entorno por aplicación. Requiere configurar directorios, reglas y responsables | Un Worker y un entorno por repositorio. Menos reglas de raíz y más conexiones |
| Permisos y fallos | Los accesos al código se gestionan por repositorio. Un fallo del selector es común | Los permisos y fallos del repositorio se limitan a un producto |
| Entregas y reversión | Cada aplicación conserva su árbol, lockfile, artefacto y referencia en la cartera | Cada repositorio aporta una historia de entrega dedicada |

Para el siguiente ensayo técnico, usa el monorepositorio con aplicaciones autónomas. Mantén la plantilla versionada como punto de partida y prueba los cambios compartidos en la app generada. Cada producto adopta una nueva revisión con una PR propia. Los paquetes compartidos se justifican cuando dos productos necesiten actualizaciones repetidas bajo un contrato comprobado. La decisión de mover conexiones existentes queda pendiente de un ensayo real con Workers independientes, revisión de permisos y autorización del titular.


## Sincronización posterior — 06/12/2026

Se conserva el ensayo anterior como referencia histórica. Esta revisión actualiza las raíces Cargo al árbol exacto de `2de8854ad662cf1a8019e216ee77677ede4a1817` (V1.1, múltiples envíos y Web Locks), Work al árbol exacto de `e2d8dea7cd5abb2f3d175172e244d9d16a75b8b7` (guardas comerciales y recuperación de datos) y platform al directorio del commit `e10165e8579995321df18336e3254a4fdc5d349a` (registro actualizado y verificación HTTP). Build conserva su raíz de `a745ffc13323d254b913b1da733fca9e402e2a9d`.

El selector del workflow debe comprobar Cargo, Work y la plataforma por sus cambios, sin recompilar Build por una modificación ajena. El resultado previo del ensayo de los tres pilotos es [47676792758](https://github.com/osanchez2006/multiweb-lab/actions/runs/47676792758). El nuevo ensayo se limita a CI y dry-run; no modifica conexiones de Cloudflare. El Worker heredado de Build sigue mostrando checks de Workers Builds fallidos para ramas de otros productos, por lo que su filtro de conexión requiere revisión por el titular. No fusionar ni desplegar la rama de ensayo.
