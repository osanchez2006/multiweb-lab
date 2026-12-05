# Ensayo reversible de arquitectura Multiweb

Este branch review/multiweb-layout no es una migración ni se debe fusionar sobre main. No contiene un Worker raíz comercial. No usa credenciales ni despliega. Su propósito es comprobar una posible estructura de monorepositorio de aplicaciones independientes.

## Origen exacto

- apps/build-toolkit: árbol Git completo de a745ffc13323d254b913b1da733fca9e402e2a9d, rama develop/build-toolkit.
- apps/cargo-toolkit: árbol Git completo de e061c85f27620deffdc3a86c5c35d702d7a863bc, rama develop/cargo-toolkit.
- platform/ y docs/platform/: base de 234bc582e53d2e27e1d6d640bbbffb6d0d1c56d5.

Los árboles originales se reutilizan sin alterar archivos de las aplicaciones. Sus workflows anidados quedan como referencias (GitHub solo ejecuta workflows en la raíz); cada aplicación conserva su propio package.json, lockfile, Astro, Wrangler y almacenamiento. No se incluye Work: el commit local reportado b8aed7d no está accesible en GitHub.

## Prueba

El workflow raíz usa una matriz con directorios de trabajo distintos. Instala desde cada lockfile, verifica tipos, unitarias, compilación, Chromium y empaquetado Wrangler en modo dry-run. No autoriza indexación ni publicidad. El resultado demuestra únicamente si el código se puede compilar y verificar en raíces separadas; no acredita configuración de Cloudflare ni usuarios.

## Alternativas

| Criterio | Monorepo con apps independientes | Repositorios independientes + plantilla |
| --- | --- | --- |
| Mantenimiento común | Facilita cambios coordinados | Versionar plantilla y propagar correcciones |
| CI | Filtros de rutas y matrices; evitar construir todo por cada cambio | Workflows locales por producto |
| Cloudflare | Worker por app con directorio raíz y filtros de compilación | Worker por repositorio con raíz simple |
| Rollback | Requiere identificar versión exacta por app | Historial y rollback por producto |
| Permisos | Compartidos a nivel de repositorio | Aislamiento por repositorio |
| Migración | Puede conservar código bajo apps/; revisar historial y despliegues | Crear repositorios a partir de ramas sin mezclar raíces; requiere autorización |
| Escala | Centraliza coordinación de 10–30 webs | Reduce acoplamiento, aumenta coordinación de actualizaciones |

Recomendación provisional: mantener productos independientes y usar la plantilla versionada. El ensayo comprueba la alternativa monorepo antes de elegir. No compartir paquetes hasta que se identifique una necesidad real y sus contratos. Si se opta por monorepo, preparar pipelines con filtros por aplicación, preservar ramas/commits originales, configurar cada Worker y hacer un ensayo no indexable antes de cualquier migración comercial. Si se eligen repositorios independientes, migrar la historia y comprobar que las conexiones de Worker apuntan al repositorio correcto, sin borrar ramas históricas.

La decisión comercial y las conexiones de Cloudflare quedan pendientes de autorización. No fusionar este ensayo.
