# Paquete operativo de validación — 06/12/2026

Ejercicios con datos ficticios. El moderador entrega únicamente las tareas, no las respuestas. Reclutar personas adultas del público objetivo, preferentemente angloparlantes para evaluar la versión inglesa. No pedir datos de clientes, nóminas ni domicilios. No registrar nombres, correo, IP o grabaciones sin autorización. Abrir la URL fija en un perfil de prueba y guardar su identificador de versión. Las sesiones de desarrollo no sustituyen usuarios externos.

## Build — tarea principal

URL V4 verificada, commit 2a4e8db: https://faca01a9-multiweb-lab.oscarsnzz2006-0ed.workers.dev/

Planificar una reforma de dos habitaciones en unidades métricas y EUR:
- Salón: suelo de 5 × 4 m, sin deducciones, 10% de merma, cajas de 2,2 m² a 25 EUR.
- Dormitorio: 5 × 4 m, altura 2,5 m, huecos de 3 m², dos manos, rendimiento 10 m²/L, 10% de merma, botes de 5 L a 28 EUR.
- Guardar ambos cálculos en un proyecto con sus habitaciones. Encontrar presupuesto de compra y exportar CSV.
- Secundaria: registrar cuatro cajas de suelo ya compradas y consultar el coste pendiente.

Clave del moderador: suelo 22 m² con merma, 10 cajas, 250 EUR. Pintura 9,24 L, 2 botes, 56 EUR. Total 306 EUR. Después de comprar cuatro cajas, quedan seis de suelo por 150 EUR, más 56 EUR de pintura; total pendiente 206 EUR. Verificar también que la lista tiene ambas habitaciones y conserva el cálculo tras recargar. Basado en docs/V4-AUDIT.md y tests/browser/audit-project.spec.ts.

## Work — tarea principal

URL histórica: https://multiweb-work-toolkit-preview-ebd9771.oscarsnzz2006-0ed.workers.dev/

Configurar una rotación 4 días trabajados y 4 libres (DDDDOOOO), ancla 27/02/2024, turno diurno 07:00–19:00, descanso previsto 30 min, modo de reloj local. Registrar el turno real del 27/02/2024 de 22:00 a 06:00, descanso de 45 minutos. Consultar el resumen y exportar CSV y calendario ICS.

Clave: turno previsto 11 h 30 min; real 7 h 15 min; diferencia −4 h 15 min; el turno nocturno corresponde a la fecha inicial. CSV con datos reales; ICS de jornadas previstas. Usar datos ficticios. El moderador verifica también persistencia. No atribuir a la preview histórica las mejoras de e2d8dea.

## Cargo — tarea principal

URL: https://multiweb-cargo-toolkit-preview-2de8854.oscarsnzz2006-0ed.workers.dev/

Crear un envío con tres cajas de 60 × 40 × 35 cm, 5 kg por caja, y dos cajas de 30 × 20 × 18 cm, 8 kg por caja. Usar un perfil métrico con divisor 5.000 cm³/kg, sin redondear lados, redondeo hacia arriba de 0,5 kg por caja, tarifa 1,65 USD/kg y fijo 8 USD. Comparar con el cálculo por envío sin incremento, tarifa 2 USD/kg y fijo 8 USD. Guardar y exportar el informe.

Clave: 5 cajas, 0,2736 m³, 31 kg reales, 54,72 kg volumétricos agregados. Por caja: 17 × 3 + 8 × 2 = 67 kg facturables, 118,55 USD. Por envío sin incremento: 54,72 kg, 117,44 USD. Secundaria: duplicar el envío, cambiar el nombre y comprobar que el original se conserva. No usar la estimación de palé como garantía de estiba.

## Registro y decisión

Usar platform/user-sessions.example.csv como cabecera de registro privado; no subir registros individuales a un repositorio público. Resultado: sin ayuda correcto / con ayuda correcto / incorrecto / abandono. Tiempo desde lectura hasta resultado. Anotar bloqueos, interpretación, alternativa habitual y próxima ocasión real de uso. No contar ejecuciones automatizadas como personas. Diez sesiones por piloto, al menos ocho tareas centrales correctas sin ayuda, y ausencia de errores críticos de cálculo o pérdida de datos como criterio inicial. Si se detecta un fallo crítico, corregir y volver a probar la versión identificada.

Texto de invitación (inglés): "I'm testing a free browser tool for [home renovation / shift planning / shipping estimates]. Would you be willing to try a short fictional task and tell me what is confusing? No account or personal work data is needed. This is a usability test, not a request for reviews or ad clicks."

No hay sesiones realizadas a la fecha de esta ficha.


## Data — tarea principal (V0.4; ejecutar cuando exista una preview fija verificada)

Datos sintéticos, delimitador coma, identificador id. Original: id,name,qty con filas 001,Paint,2; 002,Tile,4; 004,Tape,5. Actualizado: name,qty,id con filas Paint,3,001; Tape,5,004; Grout,1,003. Encontrar añadidos, eliminados, modificados y sin cambios; descargar informe CSV y JSON. Segunda tarea: usar id,x con filas a,1; b,2; a,3; elegir conservar última, comprobar original intacto y descargar CSV limpio. No usar datos de clientes ni archivos sensibles. Moderador: resultado esperado 1 añadido (003), 1 eliminado (002), 1 modificado (001 qty 2→3), 1 sin cambios (004), limpieza b,2 y a,3. Si se prueba Excel, proporcionar libro de valores sin fórmulas con cabecera única y seleccionar la hoja correcta; no exigir fidelidad de formatos. Registrar resultados y dificultades, sin inventar usuarios.

## Label — tarea para usuarios (V0.3, ejecutar sobre preview verificada)

Datos sintéticos: A4 portrait, 60 × 42 mm, márgenes X/Y 10, gaps 2, offsets 0, tres posiciones usadas. Importar TSV con cabecera code,title,qty separada por tabuladores y filas 001,Blue screws,12; 002,Washers,8. Resultado: 18 posiciones por hoja, 2 hojas, 15 etiquetas en primera y 5 en segunda, 13 espacios libres en última. Descargar SVG de segunda hoja y calibración de 100 mm; no imprimir en stock hasta prueba de escala en papel. Validar GTIN ejemplo 5901234123457 y comprobar que el terminado en 8 es incorrecto. Code128 de ejemplo BIN-001 se prueba digitalmente; impresión y lectura física requieren dispositivo y usuario, no declarar certificación GS1. Registrar comprensión del delimitador, cantidades y reutilización.

## Cut — tarea para usuarios (V0.1, ejecutar sobre preview verificada)

Una sola familia de material ficticio, mm, kerf 3 por pieza, trims 0, umbral resto 150. Stock onhand 1000×1 precio 0 y buy 2400×4 precio 12. Partes Rail 900×2 y Support 450×4. Resultado verificable: seis partes, coste adicional 24, 3.600 mm terminados, 18 mm kerf; revisar cada barra y conservación (longitud total = terminadas + kerf + trims + resto reutilizable + scrap). No exigir una combinación concreta si cumple la misma métrica. Caso de prueba de mínimo: dos partes de 1197 mm, kerf 3, stock idéntico 2400, trims cero; una barra, cero resto, prueba por cota. Caso de insuficiencia: stock 1000×1, piezas 700×2, una sin asignar. Descargar informes. No ejecutar cortes ni usar para ingeniería estructural. Registrar si la persona comprende objetivos, supuestos, parcialidad y límites.

## Auto — tarea principal

[Preview verificada](https://multiweb-auto-toolkit-preview-403824c.oscarsnzz2006-0ed.workers.dev/) · commit `403824c`.

Caso ficticio predeterminado: 5 años, 15.000 km/año, EUR; calcular total de ambas opciones (28.050 y 27.700), identificar diferencia 350, comprobar gasto energético y coste mensual, cambiar distancia y comprobar sensibilidad, exportar JSON. Probar distancia cero (coste/km no aplicable), pérdida de recarga y PHEV. Explicar que reventa y precios son supuestos y no ofertas. Registrar si se entienden las diferencias entre coste económico, pago mensual y coste inicial. No introducir datos financieros privados. Validación con usuarios no realizada.

## Auto V0.3 — tarea adicional
Viaje ficticio 300 millas, 30 US MPG, 3,50/galón, 2 personas, otros gastos 20, 12 viajes/año: 10 galones, 35 combustible, 55 total, 27,50 por persona, 660 anual. Cambiar a UK y comprobar que limpia entradas y usa imperial MPG con precio por litro. Comparar propiedad con unidades equivalentes; informe JSON incluye unidades originales y métricas. No introducir datos financieros privados.

## Energy V0.2.1 — tarea principal

[Preview verificada](https://multiweb-energy-toolkit-preview-2cd1052.oscarsnzz2006-0ed.workers.dev/) · commit `2cd1052`.

Caso de consumo medido 1000/1000/1500 kWh, tarifas ficticias predeterminadas. Desplazar 200 kWh y confirmar 3500 kWh conservados, A 1196, B 918,25 primer año, ahorro por shift B 46. Crear aparato ficticio, modificarlo, intentar cálculo sin aplicar, descartar y eliminar; confirmar reporte. Laptop 60 W × 6 h × 250 días, standby 2 W conectado 365 días: 90+14,52=104,52 kWh. Probar horas inválidas, cuotas y tarifas equivalentes. Validar comprensión de supuestos, no solicitar facturas privadas ni simular usuarios.

## PDF — tarea principal

[Preview verificada](https://multiweb-pdf-toolkit-preview-d47c053.oscarsnzz2006-0ed.workers.dev/) · commit `d47c053`.

Preparar dos PDFs estáticos sintéticos con páginas numeradas, uno de tres y otro de dos. Revisar mapeo de fuentes, crear dossier con 3-1 de fuente 1 a 90 grados y 1 de fuente 2 a 0; appendix con 2 de fuente 2. Esperado 4 y 1 páginas, orden exacto, rotación relativa, manifiesto versión 2 con SHA-256 de fuentes y salida seleccionada. Probar página inexistente, nueva selección invalida plan, cifrado rechazado. Verificar cada página en visor confiable. No solicitar documentos confidenciales ni presentar hash como firma/autoría, sanitización o prueba forense. Registrar si se entiende el mapeo, orden y límites.


## Image — tarea principal

[Preview verificada](https://multiweb-image-toolkit-preview-ad40e9e.oscarsnzz2006-0ed.workers.dev/) · commit `ad40e9e`.

Usar imágenes sintéticas estáticas, una horizontal 1600 × 800 y una PNG transparente. Crear perfil 800 × 800 contain: esperar 800 × 400 centrados con padding; probar cover centrado, JPEG/WebP con presupuesto alcanzable y PNG transparente, y perfil que requiera ampliación con no-upscale. Revisar miniaturas y archivos ZIP: dimensiones y bytes reales, informe con cada éxito o fallo, ningún archivo fallido incluido. Cambiar perfil y comprobar que invalida resultados previos. Probar móvil físico cuando sea posible; no usar fotos privadas, ni afirmar limpieza certificada de metadatos, seguridad o cumplimiento de marketplace.
