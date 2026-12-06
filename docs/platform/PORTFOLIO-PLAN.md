# Estrategia de cartera antes de comprar dominios — 06/12/2026

El titular prefiere preparar las webs completas, sus pruebas y previews gratuitas antes de contratar dominios y lanzar AdSense. Se adopta esa estrategia, sin convertir diez webs en límite. La propuesta anterior de lanzar Build primero permanece como antecedente; no es una orden de compra. Sin gasto nuevo, indexación o monetización hasta aprobación.

## Evidencia de investigación recuperada
Se ha leído el CSV completo Multiweb_Base_palabras_G32-G66.csv: 45.551 filas/keywords únicas, 45.891 registros originales (340 repeticiones entre exportaciones). Recuento por etiqueta exacta de temática: Excel 447 términos, 41 con volumen >=5.000; API y automatización 810/31; Etiquetas y códigos de barras 629/27; Corte CNC y fabricación 402/11; Automoción 2.567/321; Ahorro energético 1.100/47; PDF especializado 2.504/23. No se suman volúmenes de variantes como demanda independiente. No se han certificado los filtros geográficos ni la dificultad SEO. Pujas superiores Ads no son CPC de editor ni RPM. No se publica el banco privado de keywords.

Consultas exactas en CSV: excel duplicate finder 50.000 sin puja; json validator 50.000/9,41 EUR; upc label generator 50.000/6,87 EUR; compare 2 excel files 5.000/7,74 EUR; cut list optimizer 5.000/3,51 EUR; fuel cost calculator 50.000/7,73 EUR; electricity cost calculator 5.000/3,52 EUR. Datos anteriores, no nuevos volúmenes ni previsiones.

## Candidato cuarto: Data Toolkit
Hipótesis de producto: inspección, conciliación y limpieza de datos local; comenzar con CSV, validar posteriormente XLSX y JSON en flujos separados. Competencia directa anunciada: ExactDiff https://exactdiff.com/tools/ ; SheetClarity https://sheetclarity.com/ ; WinPure https://winpure.com/duplicate-record-finder/ ; JSON Drift https://jsondrift.com/ . Consultado 06/12/2026. No hay prueba comparativa de uso ni medición SERP localizada. La privacidad local, el cotejo por clave y la detección de duplicados no son ventajas exclusivas. CSV inicial no satisface íntegramente intención Excel; no anunciar XLSX hasta implementarlo y probarlo.

Primera implementación V0.1, commit d995564e5a199f152ffd49261d7fe229818472a7, PR #5. Importación de texto UTF-8/CSV local, delimitadores explícitos, análisis de duplicados y claves vacías, comparación por identificador exacto, rechazo de ambigüedad y diferencias de esquema, exportación JSON. Sin persistencia, publicidad, dominio ni preview pública. Límites 500.000 caracteres, 5.000 filas y 100 columnas por entrada; nuestro banco de 45.551 filas supera el límite actual. CI iniciado en 47695811174. No fusionar sobre main.

## Cartera provisional
1 Build V4 (preview actual validada); 2 Work V1 (estabilización empaquetada sin desplegar); 3 Cargo V1.1 (preview validada); 4 Data V0.1 experimental; 5 etiquetas/catálogos; 6 fabricación/corte; 7 automoción; 8 energía; 9 PDF especializado; 10 por seleccionar. Las candidatas restantes requieren contraste de competencia, intención, costes y riesgo. No crear webs duplicadas entre familias; evaluar solapamiento con Cargo y Build.

## Puertas de aceptación
Para cada producto: conjunto funcional conectado, al menos 20 casos de referencia cuando proceda, tipos/unitarias, E2E escritorio/móvil, accesibilidad, seguridad de importación/exportación, rendimiento, privacidad, SEO técnico, CI reproducible, preview aislada noindex, evidencia de utilidad y plan comercial. Validación con usuarios externos no sustituible por CI. Dominios y cuentas de anuncios solo tras decisión explícita del titular. Si el producto no cumple criterios, mantenerlo experimental, no declarar terminado.

Próximos pasos: terminar Data antes de multiplicar prototipos; preparar un mecanismo de despliegue no comercial aislado para las apps restantes; preservar main; ensayar arquitectura conjunta sin migración; mantener registro y documento maestro acumulativo.

## Resultado comprobado de V0.1

[CI 47695811174](https://github.com/osanchez2006/multiweb-lab/actions/runs/47695811174) terminó correctamente: 14 unitarias, 6 Chromium (3 escenarios en dos dispositivos), 5 páginas HTML auditadas, tipos, compilación, npm audit sin vulnerabilidades reportadas y dry-run. No hay preview pública ni validación humana. Los resultados son de la compilación local del runner. Se preserva main.