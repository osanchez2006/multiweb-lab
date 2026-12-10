# Criterios de diseño por producto — V69 (09/12/2026)

La revisión de las capturas públicas V68 muestra que Build es un catálogo de acceso directo, Work y Cargo tienen portadas diferenciadas, y siete pilotos comparten una composición de texto y paneles muy similar. No se debe aplicar la nueva portada de Data como otra plantilla repetida.

## Decisiones comunes
- Componentes y tipografía local, HTML semántico, contraste comprobado y estados explícitos. Sin fuentes remotas, recursos generativos de relleno, supuestos testimonios ni contadores comerciales ficticios.
- Una llamada a la acción principal y ejemplos propios del trabajo real, con datos ficticios identificados como ejemplos. No ocultar límites de cálculo o de importación.
- Móvil: controles y acciones en orden lógico, áreas de pulsación de al menos 44 px cuando sea practicable, sin desplazamiento horizontal de la página. Las tablas anchas pueden mantener un contenedor desplazable enfocable y etiquetado.
- Escritorio: aprovechar el ancho para comparar entradas relacionadas; evitar grandes espacios vacíos y jerarquías tipográficas que empujen las acciones fuera de la primera pantalla.
- Las ilustraciones deben explicar una función. Los colores deben diferenciar visualmente estados sin ser la única señal.
- Verificación: conservar todas las pruebas existentes, comprobar 320/390/1440 px, estados vacío/cargado/error, axe, ausencia de peticiones inesperadas, integridad de paquete y capturas reales. La auditoría automática no sustituye la inspección visual ni la validación con usuarios.
- No modificar identidad de URL, privacidad ni lógica de cálculo por razones puramente estéticas.

## Dirección de los próximos pilotos (propuesta, no implementación)
| Producto | Dirección visual | Ejemplo funcional que debe ocupar el protagonismo |
| --- | --- | --- |
| Data | Tinta y verde petróleo, cuadrícula con diferencias | Comparación de tablas por identificador; implementado como piloto V69 |
| Cut | Taller editorial, tonos minerales y acento naranja oscuro | Barra a escala con piezas, kerf y sobrante; lista de compra ligada a ejemplo real |
| Label | Blanco y azul tinta, referencias de imprenta | Hoja con filas, columnas y celdas ocupadas; calibración y restricciones explícitas |
| Auto | Azul pizarra, comparación de costes neutral | Barras de coste total por vehículo, con supuestos editables y sin recomendaciones financieras |
| Energy | Verde profundo y acento amarillo moderado | Desglose de consumo y coste por aparato o periodo, sin precios de proveedores ficticios |
| PDF | Papel, grafito y acento borgoña | Secuencia de documentos, selección de páginas y paquete resultante |
| Image | Grafito claro y violeta sobrio | Una imagen geométrica de demostración en tres proporciones; distinguir contain y cover |
| Build | Conservar orientación al catálogo y navegación directa | Materiales y proyectos; no sustituir por una portada decorativa |
| Work | Conservar azul marino y lima, calendario como elemento central | Rotación, excepciones y horas, mejorar densidad móvil |
| Cargo | Conservar azul oscuro y lima, esquema de carga | Medidas de cajas y planificación, preservar identidad |

Los ejemplos se calcularán o verificarán con entradas sintéticas y se etiquetarán como tales. El orden de implementación puede variar según utilidad, pruebas y evidencia visual. No se propone cambio de dominio, logo definitivo registrado ni activación comercial.
