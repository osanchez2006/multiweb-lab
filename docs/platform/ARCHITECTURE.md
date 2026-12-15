# Arquitectura reutilizable de Multiweb

## Aplicaciones por separado, plantilla versionada

Los tres pilotos prueban necesidades distintas con la misma base de infraestructura. Astro prepara HTML estático. TypeScript ejecuta fórmulas, validación e interacción en el navegador. Workers Static Assets entrega los archivos. El producto posee sus rutas, metadatos, Worker, origen, almacenamiento y despliegue. Esta fase mantiene los pilotos en ramas de desarrollo independientes para evaluar sus cambios antes de decidir dónde vivirán a largo plazo.

| Opción | Beneficio | Coste | Decisión |
| --- | --- | --- | --- |
| Ramas de producto en el repositorio actual | Menor fricción para probar con la infraestructura existente | Una rama de Git no proporciona por sí sola aislamiento de despliegue. Las apps con archivos raíz distintos producen conflictos si se intentan fusionar | Útil durante el piloto, con Worker por producto |
| Monorepositorio de aplicaciones y paquetes | Cambios comunes en una PR y una política uniforme | Hay que mover las raíces y editar pipelines, cachés y filtros de Cloudflare | Reevaluar cuando haya evidencia de duplicación costosa y se pueda ensayar el cambio fuera de Build |
| Repositorios por producto | Permisos, CI y rollback separados. La conexión Git de cada Worker es explícita | Actualizar dependencias y piezas compartidas exige coordinación | Opción preferida si las configuraciones raíz y los ritmos de lanzamiento divergen. Requiere decisión antes de la primera fusión cruzada |
| Plantilla versionada | Nuevas apps copiadas con configuración y pruebas reproducibles | Los cambios posteriores no llegan automáticamente a aplicaciones ya creadas | Implementada como punto de partida reutilizable de bajo riesgo |
| Paquetes internos compartidos | Parches y pruebas reutilizables en varias aplicaciones | Añade publicación o workspaces, matriz de versiones y contrato de migración | Extraer después de identificar consumo real de una pieza en dos productos. Empezar por validación de archivos y exportaciones |

### Piezas implementadas

| Componente | Base reutilizable | Límite del contrato |
| --- | --- | --- |
| Interfaz | Estructura Astro, salto al contenido, navegación, etiquetas, foco, resultado anunciado, impresión | La identidad y el contenido se editan por producto |
| Cálculos | Validación de cifras finitas y rangos, conversión m²/ft² y caso de referencia de paquetes | Las fórmulas específicas y sus hipótesis viven en cada aplicación |
| Estado y archivos | Claves derivadas del producto, JSON con versión y límites, CSV escapado, descarga local | Los flujos de múltiples proyectos o migraciones necesitan sus propias pruebas |
| Controles web | Metadatos, OG, canónicas, breadcrumbs, robots, sitemap, cabecera `noindex` y `ads.txt` opcional | Solo una compilación comercial autorizada publica canónicas y sitemap. La verificación del vendedor nunca carga publicidad |
| Automatización | Validación de configuración, tipos, unidades, Chromium móvil/escritorio, axe, auditoría del HTML, lockfile, CI sin credenciales y dry-run | El chequeo estático cubre el resultado y enlaces locales. La comprobación remota necesita el Worker y URL específicos |
| Gestión | Registro JSON local y CLI sin dependencias, ficha mensual separada de hipótesis | Los registros no emiten datos de usuarios ni disponen de panel web público |

### Integración posterior

La rama de plataforma añade `platform/` y `docs/platform/`. Se puede revisar su contenido por separado y generar aplicaciones de prueba fuera de las raíces de producto. Los cambios de Build, Work y Cargo no se deben aplicar sucesivamente sobre `main` como si fueran parches de una misma aplicación. Es probable que entren en conflicto `package.json`, los lockfiles, `astro.config.mjs`, `wrangler.jsonc`, `src/` y CI. Antes de promover un piloto, asigna la raíz de su producto, fija el Worker y sus ramas, ensaya una publicación sin indexar, registra el punto de rollback y verifica que el artefacto corresponde a su commit. Si se decide un monorepositorio, diseña una PR aparte con filtros de compilación y condiciones de publicación por producto.

El disparador existente de Workers Builds también ejecutó la comprobación de la raíz heredada de Git sobre la rama de plataforma y terminó con error. La raíz de esa rama contiene herramientas y documentación. La comprobación de la aplicación generada se ejecuta en su propio directorio, con su lockfile y Worker. Acotar los disparadores por producto queda pendiente de la decisión sobre raíces y repositorios. [Comprobación de Workers Builds](https://github.com/osanchez2006/multiweb-lab/runs/145430861485)

Las previews reciben `noindex` por metadato y por cabecera de los activos. Deben permitir el rastreo para que el buscador lea la directiva. Una preview con datos internos requiere control de acceso aparte. La plantilla mantiene las claves y los datos de pruebas fuera de la URL. [Cloudflare sobre cabeceras estáticas](https://developers.cloudflare.com/workers/static-assets/headers/) · [Google sobre `noindex`](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
