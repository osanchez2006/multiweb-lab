# Work Toolkit

Aplicación Astro y TypeScript de Multiweb Lab para personas con turnos rotativos, trabajadores por horas y profesionales independientes. La web y sus herramientas están en inglés.

- El planificador enlaza una rotación por fechas, el trabajo real, los descansos, resúmenes de semana y mes y una estimación de horas extra. Guarda un espacio de trabajo por navegador y origen.
- El directorio reúne duración, horas y descansos, conversión decimal y horas extra. Los artículos de calendario rotativo y timesheet explican sus casos de uso y enlazan con el mismo planificador.
- Se puede imprimir un informe, exportar CSV de horas, exportar las jornadas previstas en ICS y hacer una copia completa en JSON.

## Desarrollo

Con Node 24, ejecuta desde la raíz de la rama independiente `develop/work-toolkit`.

```text
npm ci
npm run check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run dev` abre el entorno de desarrollo y `npm run preview` sirve el artefacto `dist/`. El resultado predeterminado incluye `noindex` en HTML y cabeceras estáticas, y su sitemap está vacío. La indexación comercial exige `WORK_TOOLKIT_INDEXABLE=true`, `WORKERS_CI_BRANCH=main`, `WORK_TOOLKIT_CONTENT_REVIEWED=true`, coincidencia exacta de `WORK_TOOLKIT_SITE_URL` y `WORK_TOOLKIT_PUBLISH_ORIGIN`, y `WORK_TOOLKIT_OWNER` y `WORK_TOOLKIT_CONTACT` aprobados. Proporciona esas variables al entorno de compilación; en desarrollo no se publican datos del operador. Para ejecutar Chromium contra una vista previa publicada, configura `WORK_TOOLKIT_PREVIEW_URL` con su origen.

La [ficha técnica de Work Toolkit](docs/WORK-TOOLKIT.md) documenta las fórmulas, los límites, la comparación de competidores y la comprobación de previsualización.
