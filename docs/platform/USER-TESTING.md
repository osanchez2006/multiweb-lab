# Validación con usuarios

Reclutar diez personas por piloto que hagan la tarea correspondiente en su contexto. Repartir entre móvil y ordenador, anotar dispositivo y comparar con las alternativas que ya usan. Preparar datos ficticios, una URL fija noindex y una copia de respaldo de cada ejercicio. Solicitar permiso antes de tomar notas identificables o grabar. Guardar únicamente códigos de sesión, observaciones y tiempos. Una persona del equipo no cuenta como participante externo.

## Guiones

| Piloto | Participantes y tiempo | Tarea principal, sin ayuda | Comprobación y observaciones |
| --- | --- | --- | --- |
| Build Prep Kit | Personas que planeen reformas y profesionales que compren materiales. 20–25 minutos | Crear un proyecto de dos habitaciones con las medidas dadas, guardar estimaciones de dos materiales, localizar el total y exportar la lista. Pedir que indiquen qué cantidad falta tras una compra parcial si la compilación evaluada admite ese flujo | Configuración correcta de habitaciones y unidades, cantidades comprables por paquete, subtotal por moneda y CSV coherente. Observar cambios de medida, mezcla de referencias, estado de compra e interpretación del importe |
| Work Toolkit | Personas a turnos, autónomos y quien compare horas previstas y reales. 18–25 minutos | Generar un 4 on/4 off, registrar un turno real de 22:00 a 06:00 con 45 minutos de descanso, explicar los tiempos previstos y reales, y exportar el informe | El turno real dura 7 h 15 min bajo el supuesto de reloj local sin cambio horario. Comparar sin ayuda la cifra que muestra el plan. Observar medianoche, anclaje, descansos, fecha de trabajo y expectativa de hora extra |
| Cargo Toolkit | Personal de almacén, pequeños vendedores y quien estime el envío de cajas. 20–25 minutos | Crear un envío con dos referencias, una anotada en centímetros y otra en pulgadas, comparar volumen, peso real y facturable, y guardar el resumen | Comparar el resultado con una ficha de respuestas independiente calculada con el divisor del ejercicio. Si la compilación lo admite, pedir una segunda tarifa con la misma moneda. Observar si se confunden unidad, divisor y tarifa o se interpreta el plano como garantía de estiba |

Además, en Build pide a algunos participantes que restauren un JSON. En Work prueba con algunos una fecha de cambio horario y pregunta qué semántica ven. En Cargo pide que lean el alcance de la estimación de palé. Identifica estas tareas como secundarias en el registro para mantener comparable la señal principal.

## Registro

| Campo | Qué anotar |
| --- | --- |
| Sesión, piloto, commit y dispositivo | Código anónimo, URL fija, navegador, experiencia y método habitual |
| Resultado | Completado sin ayuda, completado con ayuda, abandonado o resultado incorrecto |
| Tiempo | Minutos desde que se lee la tarea hasta obtener el resultado correcto o desistir |
| Incidente | Paso, comportamiento observado, impacto, resultado esperado y posibilidad de recuperación |
| Percepción | Claridad de supuestos, confianza de 1 a 5, ventaja concreta, problema principal y próxima ocasión real de uso |
| Alternativa | Herramienta habitual y qué fue más sencillo o más lento comparado con ella |

Después de cada ejercicio pregunta qué resultado usaría en su trabajo, de dónde cree que sale y qué haría si cambian los datos. Pregunta si volvería a usarlo en un caso real y qué debería mejorar para hacerlo. Al resumir, recoge hechos observados, comentarios, tiempos y causas de ayuda por separado.

## Criterio de paso

El objetivo inicial es que al menos 8 de 10 completen la tarea principal sin ayuda y con resultado correcto. Registra el numerador y denominador reales. Los errores reproducibles de cantidades, cálculo horario, exportación, pérdida de datos o accesibilidad de la tarea central bloquean la candidatura aunque se alcance el objetivo. Corrige el problema, repite el ejercicio afectado con una versión identificada y registra el nuevo resultado. En ausencia de participantes o evidencia, registra **pendiente**. La tasa de éxito de la sesión es una señal de usabilidad. La recurrencia y la rentabilidad se comprueban con evidencia comercial posterior.

## Material operativo

Usar [VALIDATION-PACK.md](VALIDATION-PACK.md) para ejercicios con respuestas de referencia y el registro privado basado en [user-sessions.example.csv](../../platform/user-sessions.example.csv). La clave del moderador no se comparte antes de la tarea. No se han realizado sesiones externas.
