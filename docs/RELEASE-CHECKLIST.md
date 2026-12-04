# Antes del lanzamiento comercial

## Producción e indexación

- Aprobar un origen HTTPS comercial y configurarlo como `SITE_URL` únicamente en la compilación de producción. Confirmar canónicas, Open Graph, navegación de migas y sitemap. My Projects mantiene `noindex` incluso en producción.
- Verificar rutas, respuesta 404 y que el despliegue de desarrollo conserve `noindex`. Probar la PR sin fusionar y registrar el commit cuyo contenido se aprobó.
- Incorporar la identidad real del titular y el canal de contacto. `SITE_CONTACT_EMAIL` genera la ruta y el enlace de contacto al existir un origen canónico y un correo válido. Revisar la información de privacidad y los términos aplicables antes del lanzamiento.

## AdSense desactivado por defecto

- Verificar la propiedad del sitio, el estado de revisión y las ubicaciones permitidas. Configurar `ADSENSE_ENABLED=true`, `ADSENSE_ALLOWED_ORIGIN` con el origen canónico exacto, `ADSENSE_PUBLISHER` y los espacios de directorio o calculadora con sus valores reales. La compilación exige `WORKERS_CI_BRANCH=main` y un espacio válido. [Conectar un sitio](https://support.google.com/adsense/answer/7584263)
- Integrar y comprobar la plataforma de consentimiento que corresponda. En los casos que Google exige una CMP certificada, esta debe integrarse con TCF. La integración, una vez revisada, debe informar del estado inicial y sus cambios mediante el evento de ventana `buildtoolkit:ads-consent`, con `detail.granted` como booleano. El contenedor aparece y carga el proveedor solo después de recibir permiso en el origen aprobado. La CMP es responsable de las señales del proveedor y de la retirada de consentimiento, incluidos los datos y peticiones ya iniciados. [Requisitos de consentimiento de AdSense](https://support.google.com/adsense/answer/13554116)
- Comparar el `ads.txt` generado con la entrada real del panel, comprobar su respuesta pública y solicitar la verificación solo cuando el titular lo autorice. Las vistas previas y las compilaciones desactivadas no generan el archivo. [Guía oficial de ads.txt](https://support.google.com/adsense/answer/12171612)
- Comprobar separación de anuncios y controles, estabilidad visual, teclado y pantallas estrechas con consentimiento concedido y rechazado. La V3 no incluye proveedor activo ni espacios visibles en la vista previa.

## Validación reproducible

Con Node 24, instalar desde el lockfile si es necesario y ejecutar `npm run check`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit` y `npx wrangler deploy --dry-run`. Verificar los resultados de Workers Builds y el despliegue público con solicitudes sin credenciales. Para evaluar rendimiento en navegador, registrar el navegador, el tamaño del dispositivo y el perfil de red junto con cada medición.
