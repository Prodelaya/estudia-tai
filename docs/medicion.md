# Cómo interpretar las recomendaciones

## Inventario revisado el 28 de diciembre de 2026

El [registro de fuentes](../content/fuentes.json) conserva el identificador de documento, URL, SHA-256 de la copia cotejada y el par documento-respuesta de cada posición. La comparación incluye reservas y anulaciones. Una clave nula indica anulación. El control de compilación comprueba las posiciones contra este registro fijo. Para incorporar una corrección oficial hay que comprobar la nueva plantilla y registrar su versión antes de regenerar índices.

| Archivo | Posiciones cotejadas | Alcance |
|---|---:|---|
| OEP 2008 | 146 | Itinerario conservado |
| OEP 2015 | 146 | 103 definitivas en el primero y 43 provisionales en el supuesto III |
| OEP 2016 | 202 | Test con opciones III y IV archivadas y supuesto III |
| OEP 2017 | 103 | Primer ejercicio. El supuesto conserva soluciones razonadas |
| OEP 2022 | 135 | Test y supuestos III y IV |
| OEP 2024 | 135 | Test y supuestos III y IV |
| OEP 2025 ordinario | 135 | Modelo A |
| OEP 2025 extraordinario | 135 | Cuestionario extraordinario |
| **Total** | **1.137** | **1.094 definitivas y 43 provisionales** |

El archivo de 2007 conserva una copia con plantilla sin contraste directo en este registro. Queda fuera del filtro estricto. Hay además preguntas de otros años en los temas, incluidas reformulaciones sin referencia literal. Las prácticas y los controles tienen finalidad didáctica. Una respuesta cotejada permite verificar la corrección del examen de origen. La validez actual de la materia exige otra revisión. La auditoría automática de identidad compara texto, opciones, referencias y estado. Puede haber conceptos repetidos bajo enunciados diferentes.

Los ejercicios simulados conservan su propio número de posición y la identidad canónica del origen cuando reutilizan una pregunta. El servidor agrupa también los intentos previos mediante las equivalencias de [identidades](../content/identidades.json), manteniendo las filas originales. Los reemplazos de preguntas obsoletas tienen un identificador nuevo. Al corregir una práctica se descartan retiradas y anuladas. El archivo mantiene la corrección de la época.

## Regla de estudio

El escenario de partida usa la [ponderación del programa](convocatoria-2026.md). Las frecuencias son estimaciones, las horas de primera vuelta son costes iniciales editables y el reparto 7/13 es un escenario ajustable. En cada tema se distribuyen por separado el peso del test y el del supuesto según apariciones ordinarias, vigentes, literales y cotejadas desde la OEP 2022. Se incluyen extraordinarias, que pueden compartir estilo con la ordinaria del mismo año. Se añaden dos observaciones por tema y parte repartidas según el tamaño de los apartados para dar peso a novedades.

- El componente de necesidad combina en proporción 67/33 el error inicial suavizado y la fracción pendiente de retención. Se añaden dos aciertos y dos errores al calcular la facilidad inicial, evitando extremos con una sola observación.
- El criterio de retención del plan pide dos aciertos consecutivos separados por al menos 24 horas y un último acierto de antigüedad máxima de 30 días. La cola opcional de repaso conserva su margen de 20 horas para volver al día siguiente.
- Fallos, blancos y señales de ayuda pendientes pueden elevar la prioridad hasta un 50 %. Los controles válidos refuerzan la parte con peor margen respecto de objetivos de entrenamiento de 40 y 13 netas. Ambos son decisiones de diseño que conviene contrastar tras publicar la Comisión sus criterios.
- El índice ordena por peso ajustado y necesidad divididos por horas. En el orden por tema se compara su mejor apartado. Los valores sirven para priorizar la próxima sesión. No equivalen a un incremento de nota.

## Comprobación retrospectiva

La [comparación reproducible](../content/retrospectiva.json) utiliza solo convocatorias ordinarias anteriores a la evaluada para ordenar por frecuencia ponderada de las dos partes o por frecuencia por hora. La cobertura cuenta posiciones puntuables de los temas seleccionados, manteniendo el supuesto III antiguo. El coste y la clasificación temática son los actuales. Los primeros años tienen formatos distintos y algunas preguntas sin clasificar. Las tres convocatorias de evaluación y los tres presupuestos comparten información y no forman nueve muestras independientes.

Con 44 horas hipotéticas en la OEP 2025, la selección por frecuencia cubrió 15 preguntas del test y 14 del supuesto. La selección por hora cubrió 21 y 12 respectivamente. Dar prioridad exclusiva a la velocidad puede perjudicar la preparación de la segunda parte. Por eso se muestran ambas coberturas. No hay un historial longitudinal suficiente para validar retrospectivamente el efecto individual de estudiar por voz ni el supuesto combinado II + III.

## Controles y probabilidad

Los dos modelos reservados reúnen 80 + 5 preguntas de test y 20 + 5 de supuesto. Son ejercicios originales paralelos basados en el programa, con conceptos y algunas alternativas compartidos. La auditoría veta copias exactas del banco y entre controles, incluso al cambiar el orden de opciones. No se ha equiparado psicométricamente la dificultad. Para el diagnóstico solo se admite el primer intento cronometrado de cada modelo, con ambas partes y alguna respuesta puntuable en cada una. Se comprueba la exposición de la cuenta y del navegador. La consulta del repositorio o el uso de ayuda externa no se pueden detectar. Los aciertos de preguntas repetidas no constituyen una nueva muestra independiente.

[calibracion.json](../content/calibracion.json) contiene null deliberadamente. La función [estimar](../apps/web/src/lib/probabilidad.ts) requiere el formato TAI-LI-80-20-II+III-v1, independencia documentada y dos cohortes distintas, la segunda posterior. Para cada participante se necesita el resultado de un control comparable anterior al ejercicio y la etiqueta real de superación de ambas partes. Una distribución de notas del examen, sin esa correspondencia, no sirve. Usar muestras comparables por cupo, protocolo y convocatoria y documentar selección, ausencias y exclusiones. Publicar solo agregados con fuente verificable.

Los campos de ajuste y validación contienen convocatoria, fuente y grupos según dos letras. Para el test, b indica menos de 32, m de 32 a menos de 44 y a el resto. Para el supuesto los límites son 10 y 14. Cada grupo registra n y superan. Se exigen las nueve celdas con al menos 30 observaciones cada una en ambas cohortes. La frecuencia de ajuste ha de mejorar la puntuación de Brier frente a la tasa base en la validación temporal. El error absoluto medio ponderado de calibración debe ser como máximo 0,05 y la diferencia local como máximo 0,10. Estos umbrales son criterios de publicación revisables. La independencia y la representatividad se deben verificar al incorporar datos.

El intervalo de Wilson describe incertidumbre muestral de la proporción del grupo de ajuste. No incluye sesgo de selección, cambios de temario o diferencias de dificultad. La adjudicación de una plaza requiere además información sobre competencia, orden y plazas. El sistema no publica una predicción de adjudicación.
