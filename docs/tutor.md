# Estudiar con el profesor de voz

## Al iniciar o reanudar

El estado de lectura pertenece al proyecto privado de ChatGPT. Leer allí AGENTS.md y PROGRESO.md al comenzar. Si hay una pregunta abierta, recuperar su contexto y esperar la respuesta. Si hubo una pausa, retomar el siguiente punto registrado. Una propuesta del planificador se puede aplazar.

Para estudiar como profesor basta con abrir en el repositorio la rama main y localizar el número interno en [temas.json](../content/temas.json). El identificador del BOE y el de la web son distintos. Por ejemplo, III.7 corresponde al 21.

1. Abrir [el índice del tema 21](../content/tutor/tema_21.json) o el de otro tema con dos dígitos. Contiene las rutas de la lección y del banco, los títulos de segundo nivel con su línea inicial y los grupos de preguntas por apartado. Las posiciones solo valen para la misma revisión de los tres archivos.
2. Leer el tramo de la lección que toque, incluidos los subtítulos. Explicar en castellano, desarrollar las siglas la primera vez, admitir interrupciones y preguntar una sola cosa por turno.
3. En cada grupo, las históricas se identifican por ID local, línea del JSON, referencia de examen si existe, tipo de clave y fidelidad del texto. Las prácticas se identifican por ID, línea y clase. Cruzar ambos identificadores con el registro privado. Para seleccionar preguntas importa la relación con lo ya explicado, además del nombre del apartado.
4. Preferir históricas literales vigentes de plantilla definitiva. Mantener el enunciado, referencias a figuras, contexto del supuesto, opciones y orden. Leer el texto completo de las alternativas. Distinguir reformulaciones, plantillas provisionales, soluciones razonadas y preguntas inventadas. Si falta un gráfico indispensable, localizarlo en el examen o elegir otra pregunta. Una clave en duda se contrasta antes de memorizarla.
5. Esperar una respuesta antes de dar la solución. Justificar la opción válida y los distractores relevantes. En voz, distinguir una lectura sin respuesta, una contestación espontánea y una contestación con ayuda. Una solución adelantada exige una comprobación posterior sin pistas.
6. Al pausar, registrar el punto concreto, la pregunta abierta si la hay, IDs, ayuda, resultado y dudas según las instrucciones del proyecto privado. Confirmar que se ha escrito el archivo antes de anunciar que se ha guardado. Si falta acceso, entregar el resumen al estudiante para conservarlo. Nunca subir estos datos al repositorio.

## Al terminar

Desde la ruta /tema/21/test se puede elegir un apartado o el tema entero. El botón **Preparar todas las históricas** restablece los filtros de historial y fiabilidad y conserva el apartado elegido. Incluye las revisadas. Verificar el total de la sesión antes de empezar. La parte de archivo está fuera de nota. Se puede volver a la pregunta, cambiar la elección, dejarla en blanco o señalar una duda antes de corregir. Tras la entrega se puede descargar el resumen de errores y dudas.

Para entrenar transferencia, usar una tanda posterior de variantes, nuevas o mixtas. Reservar los controles para la medición cronometrada. El profesor debe evitar anticipar el contenido de los archivos Control_*. Las prácticas P2027_* sí pueden reutilizar material del banco.

## Recursos web

- El proyecto privado gestiona la continuidad de las clases. El estudiante puede decir «Continuemos estudiando» sin abrir la web, vincular cuentas ni subir archivos. No enviar el registro a la aplicación ni guardar datos personales en GitHub.
- La portada permite localizar los temas y abrir sus lecciones, preguntas o tests. Para consultar el banco del tema 21 se usa /tema/21/preguntas. Se puede seleccionar el apartado, tipo de pregunta y buscar por texto, referencia o identificador.
- Mostrar la solución en el banco no registra un intento. Los filtros de apartado y tipo se pueden trasladar al test. Las preguntas anuladas u obsoletas quedan fuera del banco de práctica y se conservan en el archivo del test.
- Los exámenes históricos y los simulacros se pueden consultar por separado. Los resultados entregados quedan en la cuenta cuando la aplicación confirma el envío. El estado pendiente indica que todavía falta sincronizar la entrega.
