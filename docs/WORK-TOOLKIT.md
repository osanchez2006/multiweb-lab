# Work Toolkit V1

## Decisión de producto

El proyecto sirve a una persona que planifica sus jornadas, captura los cambios y compara el calendario previsto con las horas que trabajó. Los datos se mantienen en el navegador. El directorio agrupa intenciones semejantes. Jornada y descansos usan una calculadora común, mientras que calendario rotativo y generador de turnos se explican en una misma guía. La página de timesheet se abre en el flujo de registro del planificador.

El encargo aportó estimaciones anteriores de Google Ads de 500.000 para *time duration calculator*, 5.000 para *payroll hours calculator*, 500 para *4 on 4 off shift calendar* y 50.000 para *Gantt chart maker*. Los datos se usan como referencia de investigación. Volumen, periodo, mercado y tráfico real requieren validación propia. El Gantt avanzado queda en reserva.

### Comparación competitiva

Revisión de páginas públicas del proveedor el 5 de diciembre de 2026. **Observado** describe controles y contenido visible. **Anunciado** identifica funciones descritas en páginas de producto o de ayuda. Esta revisión de fuentes públicas deja pendiente comparar el comportamiento móvil, el rendimiento y la importación de archivos en otras aplicaciones.

| Competidor | Oferta y alcance observados | Implicación para Work Toolkit |
|---|---|---|
| Toggl | **Observado**. Controles de cálculo de duración, tres modos, bloques, deducción y CSV. Su time card muestra controles de horas extra, moneda, impresión y CSV. [Duración](https://toggl.com/online-tools/time-duration-calculator) y [time card](https://toggl.com/online-tools/time-card-calculator) | La entrada rápida y la exportación son expectativas del usuario. La planificación mensual enlazada con los registros reales es la hipótesis a validar. |
| Clockify | **Observado**. Time card semanal con inicio y fin, descansos y opciones de pago. **Anunciado**. Su informe de asistencia compara capacidad, registros y horas extra dentro del espacio de Clockify. [Time card](https://clockify.me/time-card-calculator) e [informe](https://clockify.me/help/reports/attendance-overtime) | Un competidor ya ofrece previsto y real. Probar si una rotación personal guardada en el dispositivo aporta valor a quienes buscan una sesión ligera. |
| Hourdesk | **Observado**. Su directorio separa horas, hojas semanales, deducciones y paga. **Anunciado**. Declara ejecución en navegador y hojas con CSV. [Directorio](https://hourdesk.app/) | La privacidad local también existe fuera de Work Toolkit. El valor diferencial a comprobar está en pasar de calendario a registro sin volver a introducir el turno previsto. |
| AnyCalendar | **Observado**. Controles de 4 trabajados y 4 libres y otras rotaciones, con visualización y bloques de trabajo. **Anunciado**. Exportación ICS con horas flotantes. [Generador](https://anycalendar.org/shift-schedule) | Los presets y el ICS son expectativas básicas. Probar si los distintos turnos diurnos y nocturnos, los cambios de hora y el registro real mejoran la utilidad. |

## Fórmulas y límites

- **Duración**. En modo de reloj local, se convierten las horas y minutos a minutos desde medianoche. Duración bruta = (días cruzados × 1.440) + fin − inicio. Un fin anterior sin fecha explícita pasa al día siguiente. Un inicio y fin iguales en la calculadora dan cero si la fecha de fin queda vacía. El planificador exige horarios distintos dentro de cada jornada.
- **Tiempo transcurrido**. En modo de zona horaria, se resuelven ambos extremos a instantes UTC mediante `Intl.DateTimeFormat`. Los horarios omitidos por el cambio de hora se marcan. Para un horario repetido se aplica una sola regla, primera o segunda ocurrencia, a ambos extremos. Por ejemplo, 01:15 a 04:15 del 30 de marzo de 2025 en Madrid da 3 horas de reloj y 2 horas transcurridas. La base IANA depende del navegador.
- **Horas netas**. Se descuentan hasta doce descansos completos expresados en minutos. Se valida que su suma no supere la duración. La conversión decimal divide entre 60 y redondea solo la presentación. La conversión inversa redondea a un minuto.
- **Rotaciones**. El patrón admite de 1 a 42 símbolos `D`, `N` y `O`, con al menos un turno. Se asigna el símbolo del resto positivo de la distancia de la fecha al ancla. Una jornada nocturna se atribuye a su día inicial. El espacio admite un registro real por fecha y hasta 1.000 registros. La ventana de fechas es de 1970 a 2100. Las fechas explícitas de una calculadora admiten hasta 31 días de diferencia.
- **Varianza**. En cada fecha con horas reales y una planificación calculable, se suman los minutos reales menos los previstos. Un día libre aporta cero horas previstas. Las fechas sin registro y los planes inválidos por el cambio de hora se excluyen de la comparación.
- **Horas extra**. Con umbral de usuario `U` y horas reales netas `H`, las horas regulares son `min(H,U)`, y las extra son `max(0,H−U)`. Importe bruto = tarifa × (regulares + extra × multiplicador). Se agregan semanas de lunes a domingo. La primera semana parcial de un mes utiliza los registros de los días anteriores del mismo ciclo semanal. El cálculo cubre un umbral semanal, un multiplicador y un importe bruto. Las horas legales, deducciones y múltiples tramos requieren otra validación.
- **Archivos**. CSV de días del mes con minutos y diferencias reales, ICS de jornadas previstas sin datos de salario y copia JSON v1 de ajustes y jornadas. ICS usa horas flotantes en modo de reloj y UTC en modo transcurrido. Si el ICS requiere una hora local inexistente, indica qué fecha revisar. El informe mensual puede imprimirse.

## Arquitectura, privacidad y despliegue

- `src/lib/time.ts` contiene funciones puras de tiempo y paga. `src/lib/workspace.ts` valida la copia y aplica la lógica de rotación y periodos. `src/lib/transfers.ts` prepara CSV e ICS. La interfaz Astro se hidrata con módulos pequeños de TypeScript.
- Cada origen conserva su propio `localStorage` bajo `multiweb.work-toolkit.v1`. El estado se relee antes de escribir para detectar cambios en otra pestaña. La copia JSON se limita a 192 KB y se valida antes de confirmar el reemplazo. Formularios con datos laborales quedan deshabilitados hasta que se registra el procesamiento local.
- El artefacto es `dist/`. Su Worker independiente se configura en `wrangler.jsonc`. El build normal conserva `noindex, nofollow`, `X-Robots-Tag` y sitemap vacío. La indexación exige un origen HTTPS comercial y una opción explícita. La estabilización posterior exige rama `main` explícita, origen comercial HTTPS aprobado, contenido revisado, titular y contacto. Las ramas de desarrollo permanecen noindex y no publican la identidad del operador. Las páginas incluyen ejemplos, fórmulas y enlaces internos.
- `Base.astro` centraliza navegación, metadatos y un único lugar para una futura integración comercial. La preview sirve contenido sin scripts de publicidad o analítica. La futura activación requiere dominio validado, revisión del banner de consentimiento, aviso de privacidad actualizado y aprobación de AdSense.

## Limitaciones del piloto

La app tiene un espacio local y un registro real por fecha. Quedan fuera múltiples perfiles, registro por fichajes, detección de solapamientos, sincronización entre dispositivos y tramos de pago diarios o por jurisdicción. Los archivos exportados pueden contener datos laborales. El usuario decide cuándo compartirlos. Conviene validar primero la configuración de una rotación, el registro de un turno nocturno y la exportación para decidir qué pasos necesitan simplificación.

## Verificación de V1

El 6 de diciembre de 2026 la revisión de tipos pasó sin errores ni avisos. Pasaron 34 pruebas unitarias y 10 Chromium en escritorio y móvil. La batería recorrió las diez rutas públicas, comprobó la respuesta 404 y la ausencia de solicitudes a terceros, y aplicó axe a cuatro páginas en ambas configuraciones. Verificó la rotación, el registro y las exportaciones CSV, ICS y JSON. Los formularios permanecen desactivados sin JavaScript. `npm audit` informó cero vulnerabilidades.

La compilación de preview generó 11 páginas HTML con `noindex, nofollow`, sitemap vacío, cabecera estática y sin canónicas comerciales aun configurando el origen. Wrangler preparó 29 archivos estáticos. Una compilación local con origen ficticio y rama principal simulada generó 10 canónicas y 10 entradas de sitemap. La configuración rechazó indexación en la rama de desarrollo.

Perfil de laboratorio sobre el artefacto local con Chromium a 390 × 844, caché fría, CPU ×4, 150 ms de latencia, 1,6 Mb/s de bajada y 0,75 Mb/s de subida. Las medianas de LCP de tres muestras por ruta fueron 544 ms en portada, 644 ms en el planificador y 576 ms en la calculadora de jornada. CLS fue 0 en las nueve muestras. La interacción hasta el segundo cuadro tomó 27 ms para avanzar el mes y 75 ms para calcular la jornada como medianas sintéticas. Estos valores corresponden a laboratorio. Para repetir el perfil, ejecuta `node tests/profile-preview.mjs <origen>` con Chromium instalado y la preview en ejecución.

## Estabilización posterior

Se incorporan guardas de publicación equivalentes a Cargo, pruebas unitarias de autorización, descarga local del contenido ilegible y comprobación de revisión al importar un archivo de forma asíncrona. Las restauraciones siguen requiriendo confirmación. El guardado entre pestañas compara la copia leída con la almacenada; no garantiza atomicidad para escrituras exactamente simultáneas. La preview histórica de V1 conserva su commit original. El workflow de la rama verifica las nuevas pruebas; no constituye un despliegue comercial.
