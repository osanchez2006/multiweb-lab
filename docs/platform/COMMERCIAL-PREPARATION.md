# Preparación comercial — 06/12/2026

## Orden recomendado

1. Build primero como candidato: puntuación interna previa 80/100 y madurez técnica, no rentabilidad probada. Work y Cargo continúan sus validaciones en paralelo. No contratar tres dominios antes de validar el primero si el presupuesto aconseja escalonar.
2. Mantener previews fijas de pruebas; ninguna indexada ni monetizada. Actualizar Work a e2d8dea y confirmar SHA del artefacto de Cargo. El nuevo Build ha pasado CI y check Workers Builds, pero la URL fija del nuevo artefacto debe registrarse.
3. Ejecutar sesiones externas con VALIDATION-PACK.md. Revisar errores y evidencia de utilidad. Seleccionar marca/dominio después de comprobar conflictos de nombres y coste de renovación.
4. Elegir arquitectura de publicación. El monorepo con raíces y CI separados es un candidato técnicamente comprobado; no se ha migrado. Cloudflare conecta cada Worker con su propia raíz y nombre de Wrangler; limitar disparadores del Worker antiguo a las ramas que le corresponden. Los errores en ramas ajenas son coherentes con una configuración de raíz/nombre compartida; no se han inspeccionado los logs internos de Cloudflare. No desconectar, cambiar producción, ni migrar sin revisar el panel y preservar las previews. Fuentes: https://developers.cloudflare.com/workers/ci-cd/builds/ y https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/.
5. Titular aprueba identidad/contacto, revisa privacidad y términos, compra el dominio si decide avanzar. Configurar HTTPS y origen canónico, publicación explícita y sitemap; verificar Search Console antes de medir impresiones y clics. El origen se debe autorizar en las variables de cada producto. No usar datos ficticios en publicación comercial.
6. Monetizar solo después de autorización, revisión de AdSense, CMP y comprobación de señales/privacidad. Google ofrece su CMP certificada mediante Privacy & messaging; evaluar si satisface el caso y verificar los requisitos de publicidad personalizada en EEE/Reino Unido/Suiza. No cargar código de anuncios ni crear una CMP casera como sustituto. Fuentes: https://support.google.com/adsense/answer/12169212 y https://support.google.com/adsense/answer/13554116.

## Presupuesto de dominios

Tarifa estándar .com de Cloudflare Registrar consultada el 06/12/2026: 11,17 USD por registro y 11,17 USD por renovación anual. Fuente oficial: https://pricing.registrar.cloudflare.com/?q=com. Es precio de extensión, no cotización final de un nombre ni garantía de disponibilidad, impuestos o tipo de cambio. Para tres dominios estándar serían 33,51 USD/año; diez, 111,70 USD/año; veinte, 223,40 USD/año. No incluye posibles precios premium, otros servicios ni impuestos. Confirmar precio final al comprar.

Nombres iniciales a comprobar (no disponibilidad confirmada): Build Material Kit / buildmaterialkit.com; Work Shift Kit / workshiftkit.com; Shipment Toolkit / shipmenttoolkit.com. Se intentó consultar RDAP del registro .com, sin acceso al resultado. No hay validación de marcas ni autorización de compra. Buscar variantes comerciales si el nombre está ocupado o entra en conflicto; mantener las marcas internas hasta decidir. Comprobar registros y marcas en los mercados objetivo antes de adoptar un nombre.

## Evidencia y métricas

La auditoría HTTP confirma 31 rutas, noindex y ausencia de etiquetas publicitarias conocidas. Cargo completó 32 pruebas de Chromium en su preview. Work y Build disponen de previews históricas. Las métricas de adquisición y rentabilidad son aún desconocidas. El objetivo inicial de 2.000 EUR/mes antes de impuestos y 10 webs no limita el crecimiento. No prometer resultados a partir de volúmenes o pujas. Seguir ECONOMICS.md y mantener hipótesis separadas de observaciones.
