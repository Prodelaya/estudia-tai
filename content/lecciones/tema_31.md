# Internet, servicios, HTTP, HTTPS y TLS

**IV.8 · Síntesis de primera vuelta.** Lee un apartado, explica el ejemplo con tus palabras y responde sin mirar las soluciones. La elección del supuesto II + III deja este tema para el test.

## Arquitectura de Internet

**Qué ocurre al abrir una URL.** La conmutación de paquetes y la interconexión de redes heterogéneas preceden a la Web. ARPANET fue un antecedente y adoptó TCP/IP en 1983. La Web, iniciada después en el CERN, usa identificadores de recursos, documentos enlazados y protocolos de transferencia. La IETF desarrolla especificaciones de Internet difundidas como RFC. No toda RFC tiene categoría de estándar.

Al abrir una URL distingue esquema, autoridad, ruta, consulta y fragmento. El fragmento lo interpreta el cliente. DNS permite resolver nombres, SMTP transporta correo, IMAP accede a buzones y FTP separa control y datos. En modo activo el servidor inicia la conexión de datos. En pasivo la inicia el cliente. No confundas FTP protegido con TLS y el protocolo de transferencia de ficheros sobre SSH.

**Comprueba tu comprensión.** ¿Qué parte de https://ejemplo.es/guias?q=1#redes queda fuera de la petición HTTP normal?

## Semántica HTTP

**Interpretar una respuesta.** GET recupera una representación. HEAD pide metadatos sin el cuerpo de GET. POST solicita procesamiento. PUT crea o reemplaza el estado del recurso identificado. DELETE solicita eliminar la asociación. Un método seguro tiene intención de lectura. La idempotencia implica que repetir una petición idéntica tiene el mismo efecto previsto, aunque la respuesta cambie. PUT y DELETE son idempotentes, sin ser seguros.

Las familias 1xx, 2xx, 3xx, 4xx y 5xx expresan información, éxito, redirección, error de cliente y error de servidor. Distingue 201 creado, 202 aceptado, 204 sin contenido, 301 permanente, 304 sin cambios, 401 falta de credenciales válidas, 403 denegado, 404 no encontrado, 405 método no permitido, 409 conflicto y 503 servicio no disponible. ETag con If-None-Match permite revalidar una representación.

**Comprueba tu comprensión.** Una petición GET condicional comprueba que la representación almacenada sigue vigente. ¿Qué código permite reutilizarla sin reenviar el cuerpo?

## HTTPS y evolución

**Autenticación del extremo.** HTTPS protege HTTP mediante un canal seguro. El cliente valida la cadena de certificados, la identidad del servidor y el período de validez. El certificado vincula identidad y clave pública. El servidor conserva la privada. El canal proporciona confidencialidad e integridad en tránsito. No certifica que el contenido de la página sea fiable.

SSL es histórico. TLS 1.3 simplificó la negociación y retiró opciones antiguas. HTTP/2 multiplexa flujos habitualmente sobre TCP. HTTP/3 se apoya en QUIC sobre UDP con TLS integrado. La pérdida de un paquete de un flujo no obliga a bloquear por orden de entrega a todos los demás flujos de QUIC.

**Comprueba tu comprensión.** ¿Qué transporte emplea HTTP/3 para sus flujos?

## Fuentes y consulta

- [Semántica HTTP](https://www.rfc-editor.org/rfc/rfc9110)
- [HTTP/3](https://www.rfc-editor.org/rfc/rfc9114)
- [TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
