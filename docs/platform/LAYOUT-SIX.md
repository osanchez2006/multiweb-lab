# Ensayo reversible de seis raíces — 06/12/2026

Se crea review/multiweb-layout-six sobre el ensayo anterior a83afb354c648365f27e3ad96381df8ee7a2bab0. No fusionar, desplegar o cambiar conexiones Cloudflare. El directorio platform procede de 8b2be7067c2b419d485ae88de242b8cbd22984b0 y conserva el registro de seis productos. Los árboles de aplicación son exactos, no copias reescritas:

| Raíz | Commit de origen | Árbol Git |
| --- | --- | --- |
| apps/build-toolkit | 2a4e8db7fb902ab0d1af046bd4e84a34481484a0 | a9d8d8a7ca1e345f3d1445f0441c068a7635aa00 |
| apps/cargo-toolkit | 26ba31f91c70df59b1161aa5c3b33e4a5f7f3fdf | 6959a4910dda98c670ed5b49991f282b50c02665 |
| apps/work-toolkit | e2d8dea7cd5abb2f3d175172e244d9d16a75b8b7 | b9fd39ab4db4c8f5f4bb2b71418ffc3a59c15e09 |
| apps/data-toolkit | cccab11cb2fc4a28c25f1650d3a40a59f80cf14b | c9abfdb599d3382f1ce76fb158eba81e8a48eb3e |
| apps/label-print-kit | 01aa104110808088e54f668f6980ea130b2fca86 | 44cdb7634c110a65bc56fcdbf8e9c3d38c704533 |
| apps/cut-toolkit | 0c6491409701ec9df015200e3016d04205c31dbb | 0c65ec043c2358f3cf0c9e3da4dc3d80ef141840 |

El selector amplía la matriz de tres a seis productos. Cambios del workflow/selector o base de comparación desconocida ejecutan las seis suites y el generador; cambios de app ejecutan su raíz; cambios de plataforma ejecutan scaffold. Data y Label necesitan dependencias Python de pruebas, no en ejecución del sitio. El manifest de un build del ensayo identifica el commit de ensayo, no una versión publicada del producto. No se distribuye ese build. Sin secretos, anuncios, indexación, ni dominios; Wrangler dry-run. No sustituye una migración real o pruebas públicas. Las ramas fuente mantienen su propio historial y CI.
