# Continuidad de las clases de TAI

Estudia en el proyecto TAI con «Continuemos estudiando». La web puede mostrar el tema, el apartado y la pregunta abierta que el tutor haya guardado en tu cuenta. La práctica recomendada se calcula aparte. El punto se actualiza al volver a Inicio, recuperar el foco y cada minuto con la página visible, salvo durante la edición manual. Para practicar se puede abrir directamente el test del apartado o el del tema.

No tienes que importar documentos ni copiar un guion. La web no escucha el micrófono ni lee las conversaciones. El proyecto conserva su registro privado. El tutor necesita acceso al cliente durante la conversación para leer o guardar avances. Si no está disponible, los tests siguen funcionando y el registro manual es opcional.

## Activación y privacidad

Con el servicio instalado, abre **Inicio → Punto de lectura → Gestionar acceso**. Comprueba el dispositivo. Puedes permitir solo lectura, permitir leer y guardar durante 90 días, renovar el permiso o revocarlo. Sin vinculación, ningún proceso del cliente puede consultar el progreso mediante este canal. La autorización del dispositivo no prueba que una llamada esté conectada. Confirmar la primera sesión de extremo a extremo.

El permiso de lectura da acceso a los temas del tutor, el punto de lectura, los tiempos, los resultados orales, las dudas y el plan de una sola cuenta. Guardar añade eventos de estudio. Una explicación deja un repaso pendiente. Las estadísticas orales y las notas de examen permanecen separadas. La exportación de cuenta incluye los eventos. No guardar audio, credenciales ni transcripciones.

## API y separación de canales

En la web la sesión autenticada identifica la cuenta. Las escrituras de estudio necesitan las cabeceras x-estudia-usuario y x-tai-confirmar con valor voz. Solo la web permite consultar y cambiar el permiso mediante GET y POST /api/voz/vinculo con la cuenta de destino. El POST requiere el nombre de usuario coincidente, x-tai-confirmar con valor vinculo y los campos dispositivo y acceso (leer, guardar o ninguno).

El cliente del tutor usa una instancia local separada en un socket Unix. No escucha en TCP. El operador fija la identidad de la cuenta y el dispositivo en el servicio. Cada operación verifica el permiso vigente. No acepta cookies, cabeceras de identidad ni selección de usuario. Solo están disponibles estas rutas de estudio.

| Ruta | Uso |
| --- | --- |
| GET /api/voz/temas/:tema | Apartados con ID estable y revisión del tema, preguntas vigentes con referencia canónica, revisión y opciones sin clave |
| GET /api/voz/progreso | Sesión, cursor, pregunta, dudas, tiempos, plan, agregados y preguntas. Admite desde, limite entre 1 y 100 y filtro todas, pendientes o falladas |
| GET /api/voz/plan | Presupuesto, tareas, fuente y fecha de actualización |
| POST /api/voz/eventos | inicio, cursor_actualizado, pausa, reanudar, cierre, respuesta_autonoma, respuesta_con_ayuda, explicacion_sin_respuesta, duda_abierta, duda_resuelta |
| POST /api/voz/plan/eventos | plan_actualizado, pendiente_reabierto |

Cada escritura envía version 1, cliente_id único, sesion_id, tipo, revision_esperada y payload. cliente_at es opcional, en milisegundos. Los esquemas cerrados por tipo están en apps/api/src/voz-esquema.ts. La respuesta incluye event_id, revision, registrado_at y resultado calculado en el servidor (1, 0 o null). Ante un fallo de transporte repetir el mismo sobre. Si hay un 409 volver a leer el estado antes de editar.

## Cliente del tutor

Ejecutar en el dispositivo autorizado con Node 22 o posterior. El siguiente ejemplo usa el nombre de instalación del cliente. El tutor consulta el tema para obtener las referencias vigentes. El número de tema y el identificador de pregunta son ejemplos.

```sh
node /opt/tai/tai-tutor.mjs progreso
node /opt/tai/tai-tutor.mjs tema 21
node /opt/tai/tai-tutor.mjs tema 21 t21-h-001
node /opt/tai/tai-tutor.mjs plan
```

- **progreso** acepta como argumento opcional la posición siguiente devuelta por la consulta anterior. Cada página devuelve hasta 25 preguntas. Si cambia la revisión entre páginas, repetir la lectura.
- **tema** devuelve las referencias sin solución. Para una pregunta concreta devuelve el enunciado, contexto disponible, opciones y revisión. Contrastar referencias y material gráfico con el temario en la misma revisión.
- **evento** y **plan-evento** reciben por entrada estándar un único sobre JSON de hasta 16 KiB. No usar archivos ni argumentos de línea de comandos para transferir datos personales. No almacenar solicitudes ni respuestas en registros del operador. Si el conector registra los contenidos o no puedes garantizar la privacidad, no usarlo con datos reales.
- Para iniciar, usar tipo inicio, identificadores aleatorios nuevos y payload con tema, apartado, revision_temario, ancla y abierta. Para retomar una pausa, reanudar con el mismo sesion_id y payload vacío. Al actualizar, usar cursor_actualizado. Si existe una pregunta, abierta lleva pregunta_id, revision_pregunta, orden y ayuda. Si no la hay, usar null. Registrar las respuestas con su tipo antes de pasar a otra pregunta. Usar pausa con segundos_efectivos a null cuando la duración se desconoce.
- Verificar el recibo y consultar progreso al terminar. Si la operación no se confirma, conservar el registro privado y evitar reenvíos con identificadores nuevos. Con estado 403, suspender la sincronización. Una discrepancia de estado o revisión exige conciliación antes de escribir.

## Instalación en el servidor

1. Publicar solo una revisión validada y aprobada. Probar restauración aislada, migraciones y reversión. La migración v4 crea voz_eventos, voz_estado y voz_preguntas. La v5 añade voz_vinculos. Verificar las siete tablas previas y el backup diario con esquema 5. Una reversión del código conserva las tablas adicionales.
2. Separar el usuario del servicio y crear un grupo dedicado exclusivamente al tutor. Crear /run/estudia-tai-tutor con propietario del servicio, grupo dedicado, modo 2750 y sin ACL adicionales. Mantener el directorio estable al reiniciar el servicio. Si se recrea, renovar el montaje en el cliente. No usar un directorio escribible por el cliente. Verificar que voz.sock aparece con ese grupo y modo 0660. Si hay un socket huérfano, comprobar que el servicio está parado antes de retirarlo.
3. Establecer CONTENT_DIR con el temario de la versión desplegada, TAI_TUTOR_CUENTA con el ID numérico comprobado localmente y TAI_TUTOR_DISPOSITIVO con un alias único de 3 a 64 caracteres en minúsculas, dígitos, guiones y guiones bajos. Empezar por letra o dígito. Sin estos valores el canal queda desactivado. No reutilizar un alias al cambiar de dispositivo. Un permiso vincula al dispositivo completo. Revocarlo antes de reasignarlo.
4. Montar solo el directorio del socket en la misma ruta de un cliente de confianza en modo de solo lectura y asignar el grupo dedicado. Cualquier proceso de ese cliente con acceso al socket comparte el permiso. Aislarlo de tareas no fiables. Instalar deploy/tai-tutor.mjs en /opt/tai/tai-tutor.mjs como archivo de solo lectura. No montar la base, backups, secretos, Docker ni otros servicios. No publicar el socket por proxy.
5. Ensayar primero en un entorno desechable. Comprobar denegación sin permiso, lectura sin escritura, guardado, pausa, recarga web, revocación, expiración y aislamiento. Al activar producción, el titular concede el permiso en la web. Verificar con una sesión real que se recupera el apartado y que no se duplica ningún intento. Si la llamada no admite ejecutar el cliente, mantener el estudio privado y no anunciar sincronización.
