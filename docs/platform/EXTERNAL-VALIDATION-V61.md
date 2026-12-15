# Validación externa y compatibilidad — 08/12/2026

Estado: diez previews públicas noindex, no lanzamiento. Ningún participante ni resultado comercial registrado. No simular testimonios, usuarios, conversiones ni demanda.

## Primera muestra propuesta
Cinco participantes voluntarios por producto como objetivo de aprendizaje, no representatividad estadística. Priorizar Build, Data, PDF e Image para descubrir fricción; continuar los demás sin descartar los nichos por resultados de una muestra pequeña. Usar las tareas reproducibles de VALIDATION-PACK.md. Moderación neutral: no explicar los controles antes de observar; dejar que abandonen. Usar archivos ficticios o públicos de licencia adecuada, no documentos personales. Consentimiento explícito; sin grabación por defecto, sin cookies de seguimiento, nombres, emails ni archivos de participantes en el repositorio. Guardar identificadores aleatorios, versión, dispositivo, navegador, duración, éxito sin ayuda/con ayuda/fallo, observaciones anonimizadas y gravedad.

## Criterios de preparación propuestos
Bloqueante: pérdida de datos, cálculo/exportación incorrecta, archivo privado enviado inesperadamente, herramienta inutilizable. Corregir y repetir antes de promoción. Registrar problemas graves de accesibilidad y compatibilidad. Objetivo preliminar: al menos 4 de 5 completan la tarea principal sin ayuda, no usar como pronóstico de rentabilidad. Contrastar competidores por intención concreta, no por el volumen global. No contratar dominios, habilitar anuncios, indexar ni prometer ingresos hasta decisión del titular.

## Prueba WebKit
Workflow .github/workflows/webkit-preview.yml: cuatro versiones públicas exactas (Auto, Energy, PDF, Image), Linux WebKit escritorio y emulación iPhone 13, suites originales y fixtures independientes; no representa Safari real ni hardware iOS. Se crea configuración temporal en runner, no se cambian ramas de productos ni sus despliegues. No omitir aserciones si falla: investigar soporte de navegador o supuesto de test, documentar evidencia y preservar la versión publicada. Se ejecuta al cambiar este workflow o manualmente, no por cada cambio documental. Al actualizar previews, revisar explícitamente SHA y URL del workflow. Usar el cupo existente; no contratar capacidad de CI. Pendiente Safari físico, impresora/escáner para Label, taller para Cut, memoria de PDF/Image cerca de límites; no inferir RAM real de una ejecución de Linux. No activar recopilación de usuarios sin consentimiento.

Registro mínimo por sesión: identificador aleatorio | producto/SHA | dispositivo/navegador | tarea | resultado | segundos | incidencias | gravedad | próxima corrección.
