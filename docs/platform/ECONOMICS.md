# Seguimiento económico mensual

El proyecto apunta inicialmente a 10 webs y 2.000 € mensuales de beneficio antes de impuestos. La meta verifica el conjunto de la cartera y puede evolucionar. Los datos de investigación de palabras clave, puja de búsqueda y puntuaciones internas ayudan a priorizar pruebas. El RPM, los ingresos y el beneficio se registran con métricas propias después del lanzamiento.

## Hoja de datos local

Copia [`month.example.json`](../../platform/month.example.json) a una ubicación de trabajo privada. Usa `observed` para evidencia, `hypothesis` para escenarios y una fila por producto y tipo. Rellena `references` con fuente, fecha de exportación, intervalo, moneda original y tasa de conversión si procede. Un campo `null` representa datos ausentes. Utiliza cero cuando la fuente confirme un valor cero.

```bash
node platform/economics.mjs path/to/month.json
```

| Campo | Fuente y definición |
| --- | --- |
| `pageViews`, `users`, `returningUsers` | Medición agregada aprobada, con la definición y el rango temporal de entidades distintas aplicable. Las poblaciones de usuarios pueden solaparse entre webs |
| `organicImpressions`, `organicClicks` | Propiedad de Search Console de cada sitio. Mantener el mismo tipo de búsqueda y periodo en la serie |
| `toolUses` | Número de tareas completadas según un evento agregado autorizado o sesiones moderadas identificadas por separado |
| `adPageViews`, `adsRevenueCents` | Páginas vistas de la misma fuente y alcance de ingresos publicitarios. Para el beneficio usa ingreso de la fuente al cierre y separa ajustes posteriores |
| `complementRevenueCents`, `costCents` | Afiliación o suscripción confirmada y costes atribuibles. Añade el desfase entre cobro y devengo y un criterio estable para distribuir costes compartidos |
| `maintenanceMinutes` | Tiempo mensual realmente registrado. Si se valora en euros, deja constancia de la tarifa y contabilízalo una sola vez |

La referencia `Page RPM = 1.000 × ingresos publicitarios / vistas de página` del panel de Google usa ingresos estimados. El indicador calculado con ingresos definitivos en la ficha mensual debe identificarse como RPM calculado y no mezclarse con RPM por anuncio. El beneficio antes de impuestos es la suma de ingresos publicitarios y complementarios menos costes. El cálculo deja el resultado pendiente si falta un componente y separa subtotales observados y de hipótesis. [Definición de RPM de AdSense](https://support.google.com/adsense/answer/190515)

## Decisiones

- Compara tráfico, casos de uso completados y recurrencia entre meses del mismo producto y periodo comparable. Un cambio de método de medición inicia una serie nueva.
- Ajusta las horas de mantenimiento, costes directos y cobertura de datos por piloto antes de extrapolar. Al evaluar el total de la cartera, incluye todos los productos y los costes compartidos una sola vez.
- Mantén la previsión en filas `hypothesis` con el denominador, RPM y costes supuestos. Solo usa filas `observed` completas y trazables para declarar rentabilidad demostrada.
