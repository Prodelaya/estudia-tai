# Sesiones de voz con confirmación en la web

En Inicio, abre **Mis sesiones de voz**, elige el tema y el apartado, indica dónde continuar y pulsa **Iniciar sesión de estudio**. Puedes guardar una pregunta, anotar una pista, diferenciar respuesta autónoma, respuesta con ayuda y explicación, abrir dudas o pausarlas junto con la sesión. Si desconoces los minutos, deja el campo vacío. Al volver, actualiza la sesión y copia el punto de reanudación al proyecto TAI. Cada acción requiere una confirmación desde tu cuenta. El plan de hoy usa la fecha de Madrid y admite duración libre. El orden de propuestas se calcula en la web mediante prioridad y plan, incorporando los refuerzos orales.

No hay grabación ni importación automática de registros privados. El archivo de progreso del proyecto permanece independiente. Una explicación deja un repaso pendiente. Las estadísticas orales y el historial de examen son independientes. Exportar incluye los eventos de la cuenta.

## Piloto con sesión web

La API necesita CONTENT_DIR con los mismos archivos del sitio. El servidor resuelve la identidad mediante la sesión y rechaza escrituras sin las cabeceras x-estudia-usuario coincidente y x-tai-confirmar con valor voz. La aplicación no entrega credenciales ni sesiones a un asistente externo.

| Ruta | Uso |
| --- | --- |
| GET /api/voz/temas/:tema | Apartados con ID estable y revisión del tema, preguntas vigentes con referencia canónica, revisión y opciones sin clave |
| GET /api/voz/progreso | Sesión, cursor, pregunta, dudas, tiempos, plan, agregados y preguntas. Admite desde, limite entre 1 y 100 y filtro todas, pendientes o falladas |
| GET /api/voz/plan | Presupuesto, tareas, fuente y fecha de actualización |
| POST /api/voz/eventos | inicio, cursor_actualizado, pausa, reanudar, cierre, respuesta_autonoma, respuesta_con_ayuda, explicacion_sin_respuesta, duda_abierta, duda_resuelta |
| POST /api/voz/plan/eventos | plan_actualizado, pendiente_reabierto |

Cada escritura envía version 1, cliente_id único, sesion_id, tipo, revision_esperada y payload. cliente_at es opcional, en milisegundos. Los esquemas cerrados por tipo están en apps/api/src/voz-esquema.ts. La respuesta incluye event_id, revision, registrado_at y resultado calculado en el servidor (1, 0 o null). Ante un fallo de transporte repetir el mismo sobre. Si hay un 409 volver a leer el estado antes de editar. La confirmación del navegador es una acción de interfaz, no una identidad independiente para ChatGPT.

## Operación

En SQLite la migración aditiva v4 añade voz_eventos, voz_estado y voz_preguntas. El reloj del servidor ordena los recibos mediante una revisión por cuenta. Nunca se convierte un tramo desconocido en minutos consumidos. No registrar audio, contraseñas ni transcripciones en los campos de texto.

Antes de publicar, comprobar el backup restaurado en un archivo aparte y la compatibilidad de la versión anterior con v4. La reversión de código no debe eliminar tablas ni restaurar automáticamente la base. Validar de nuevo el backup diario con el esquema 4.

Una futura integración autónoma requiere autorización explícita en la cuenta, identidad de cliente con caducidad y revocación, permisos study:read y study:append separados del operador de producción, y pruebas de aislamiento y revocación. Esta versión no autoriza clientes externos ni escribe desde una llamada.
