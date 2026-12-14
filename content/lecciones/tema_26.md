# Tema 26. Correo, contenedores, microservicios y nube

**IV.3 · Primera vuelta de 3 horas.** Aprovecha lo que ya manejas de Docker. Dedica 45 minutos al recorrido de un correo, 60 a objetos y fallos de Kubernetes, 45 a microservicios y nube y 30 al test. Este tema entra en tu primera parte. Los ejemplos de sistemas sirven para entrenar conceptos, sin cambiar tu elección de supuesto.

## Desde el cliente hasta el buzón

Pablo envía un mensaje a Ana desde un portátil. El cliente o **MUA** lo entrega al agente de envío **MSA**. El **MTA** emisor busca en DNS el registro **MX** del dominio de Ana. Entre servidores el mensaje viaja por SMTP. El agente de entrega **MDA** lo deposita en el buzón y Ana lo consulta desde el móvil por IMAP. Si dos MX tienen preferencias 10 y 30 se intenta antes el 10. Leer por webmail usa HTTPS entre navegador y web, aunque el servidor siga usando protocolos de correo internamente.

| Necesidad | Protocolo y puerto TCP habitual | Clave de examen |
|---|---|---|
| Transferencia entre servidores | SMTP 25 | Puede negociar STARTTLS |
| Envío autenticado desde un cliente | Submission 587 con STARTTLS o 465 con TLS implícito | En 465 la sesión TLS se inicia desde el principio |
| Recuperación local | POP3 110 o 995 con TLS implícito | Puede dejar copia. No mantiene una jerarquía sincronizada de carpetas |
| Buzón remoto sincronizado | IMAP 143 o 993 con TLS implícito | Permite consultar cabeceras, seleccionar partes y mantener banderas y carpetas en el servidor |

**Caso.** Ana mueve una carta a una carpeta desde el móvil y quiere verla allí desde el portátil. Elige IMAP. POP3 con copia en el servidor conserva mensajes pero eso no le añade sincronización. Exchange ActiveSync sincroniza también elementos como agenda y contactos mediante HTTP(S) y datos codificados en WBXML. Outlook es un cliente. En la pregunta antigua sobre **QMTP**, su puerto registrado es 209.

**Diálogo SMTP.** El servidor saluda con 220. El cliente usa EHLO para conocer extensiones o HELO en SMTP básico. Sigue el sobre con MAIL FROM y uno o varios RCPT TO. DATA obtiene normalmente 354 para empezar el mensaje, terminado por una línea con un solo punto. Un 250 indica éxito de la operación. 4xx sugiere fallo temporal con posible reintento, 5xx fallo permanente y 221 cierre. Un servidor que acepta un mensaje no garantiza que el destinatario lo haya leído. Distingue el sobre de las cabeceras visibles From y To. MIME permite partes, adjuntos y tipos de contenido. Base64 codifica, no cifra.

## Administración y autenticación del correo

| Elemento | Qué verifica o publica | Qué no demuestra por sí solo |
|---|---|---|
| MX | Servidores que reciben correo del dominio | Quién puede enviar en su nombre |
| SPF | En un TXT, qué hosts están autorizados para el dominio del remitente de sobre o HELO según el caso | Que coincida con el From visible |
| DKIM | Firma de cabeceras seleccionadas y cuerpo según los parámetros del firmante, con clave pública publicada en DNS | Que el texto sea confidencial |
| DMARC | Alineación de From visible con un dominio que supera SPF o DKIM, junto a política e informes | Que deban pasar los dos simultáneamente |

Con SPF correcto para otro dominio y DKIM correcto alineado con From se puede superar DMARC. Con SPF y DKIM correctos pero ninguno alineado se falla. Las políticas solicitadas son none, quarantine y reject. TLS protege el transporte entre extremos de una conexión. S/MIME y OpenPGP permiten proteger el contenido extremo a extremo.

**Operación.** En una arquitectura clásica puede haber una pasarela de correo en DMZ y buzones internos. Impide el reenvío abierto a terceros, controla colas, cuotas, certificados, espacio y registros. Postfix es un MTA y Dovecot presta habitualmente acceso IMAP/POP3. En Postfix, `main.cf` contiene parámetros y `master.cf` define servicios. `smtp_helo_name` es el nombre que usa el cliente SMTP saliente. `smtpd_banner` afecta al saludo del servidor entrante. La reserva 1 del supuesto IV de 2024 mezclaba estas funciones. Una edición local no modifica todos los servidores de una organización.

## Imágenes, instancias y almacenamiento

Una imagen empaqueta el sistema de archivos y metadatos de ejecución en capas reutilizables. Cada contenedor añade su propia capa escribible. En Linux comparte el núcleo del anfitrión, con espacios de nombres para aislar vistas de recursos y cgroups para contabilizar y limitar recursos. Una máquina virtual incluye un sistema invitado con kernel propio. Un registro almacena imágenes. Una etiqueta se puede reasignar, un digest identifica contenido.

| Acción | Instrucción o comando | Distractor |
|---|---|---|
| Construir la imagen desde el directorio actual | `docker build -t api:v1 .` | El punto es el contexto de construcción |
| Descargar sin ejecutar | `docker pull api:v1` | No crea una instancia |
| Crear sin arrancar | `docker create api:v1` | Para arrancar la existente se usa `docker start` |
| Crear y arrancar | `docker run -d -p 8080:80 api:v1` | Si falta la imagen, por defecto intenta descargarla. El primer puerto es el del anfitrión |
| Ver las que corren o todas | `docker ps` o `docker ps -a` | La segunda incluye las detenidas |
| Consultar salida o metadatos | `docker logs` o `docker inspect` con nombre o ID | `docker exec` abre un proceso adicional en uno en marcha |

En un Dockerfile **FROM** elige base, **COPY** añade archivos, **RUN** ejecuta al construir y **ENTRYPOINT** fija el ejecutable habitual. **CMD** ofrece comando o argumentos predeterminados que se pueden sustituir. **EXPOSE** documenta el puerto, no lo publica. Un volumen administrado permanece al retirar el contenedor salvo que se elimine también. Un bind mount conecta una ruta concreta del host. Un tmpfs en memoria no conserva datos al detenerse. Compose describe servicios, redes y volúmenes de una aplicación. Distingue la herramienta Docker del runtime containerd y del motor Podman.

**Ejemplo.** Paras y arrancas la misma instancia y conservas un archivo de su capa. La reemplazas por otra de la misma imagen y desaparece. Una imagen no recibe automáticamente lo que escriben sus contenedores. Para el fichero persistente monta un volumen o usa un servicio externo.

## Kubernetes, del manifiesto al tráfico

Reconoce la secuencia. El cliente entrega un objeto a **kube-apiserver**. **etcd** persiste el estado del clúster. Los controladores reconcilian lo declarado y lo observado. **kube-scheduler** asigna un nodo a un Pod pendiente considerando recursos y restricciones. En el nodo, **kubelet** vela por que estén en ejecución los contenedores especificados mediante el runtime. **kube-proxy**, cuando se usa, participa en la conectividad de Service. El plano de control incluye API, etcd, planificador y gestores de controladores.

| Objeto | Elígelo cuando el problema sea… |
|---|---|
| Pod | Unidad mínima desplegable. Uno o más contenedores comparten red y pueden compartir volúmenes |
| ReplicaSet y Deployment | Mantener réplicas y, a través de Deployment, aplicar versiones y reversiones declarativas, normalmente sin estado |
| StatefulSet | Identidad estable y almacenamiento persistente asociado a cada réplica |
| DaemonSet | Una copia por nodo elegible, por ejemplo un recolector de registros |
| Job y CronJob | Tarea que debe terminar o ejecución programada |
| Service | Punto estable para alcanzar Pods cambiantes. Protocolos TCP por defecto, UDP o SCTP con soporte del entorno |
| Namespace y Volume | Ámbito lógico de nombres y recurso de almacenamiento. Un volumen puede o no sobrevivir al Pod según su tipo |
| ConfigMap y Secret | Configuración general y datos sensibles. Base64 no aporta confidencialidad. Restringe accesos y protege el almacenamiento |

`apiVersion` selecciona la API y `kind` el tipo. **metadata** guarda nombre, namespace, etiquetas y anotaciones. **spec** describe lo deseado. **status** refleja el estado observado. Un selector de Service sobre `app=turnos` debe coincidir con las etiquetas de los Pods, no solo con las del propio Deployment. En un Deployment mira `spec.template.metadata.labels`.

**Diagnóstico.** El Pod está Running pero no recibe tráfico. Comprueba el selector, endpoints, puertos y readiness. La sonda de disponibilidad determina si recibe tráfico ordinario. La de vida puede provocar reinicio tras fallos suficientes. La de arranque da tiempo a una inicialización lenta antes de empezar a aplicar las otras. En Service, `port` es el puerto del servicio y `targetPort` el destino del Pod. ClusterIP ofrece acceso interno, NodePort expone un puerto en nodos y LoadBalancer solicita un balanceador al entorno. Ingress gestiona rutas HTTP(S) con un controlador. OpenShift es una plataforma basada en Kubernetes.

## Microservicios

Divide por capacidades de negocio y permite despliegue y escalado independientes. Los servicios se localizan con nombres estables y descubrimiento de servicios. Una puerta de enlace puede centralizar enrutamiento y autenticación. Tener contenedores no implica haber separado responsabilidades ni datos.

Imagina una solicitud que exige reservar plaza, registrar pago y notificar. Con **orquestación**, un coordinador decide el siguiente paso y puede ordenar liberar la plaza ante fallo del pago. Con **coreografía**, cada servicio reacciona a eventos y publica el resultado. Una saga encadena transacciones locales y compensaciones. Distingue esa orquestación funcional de programar contenedores con Kubernetes. Si un evento llega dos veces, una operación idempotente evita duplicar cobros. Añade tiempos límite, reintentos acotados solo cuando sea seguro, aislamiento de fallos y trazas con identificador de correlación.

## Nube, dos decisiones independientes

NIST describe autoservicio bajo demanda, acceso amplio por red, agrupación de recursos, elasticidad rápida y servicio medido. Escalar verticalmente aumenta recursos de una instancia. Escalar horizontalmente cambia el número de instancias. Elasticidad implica ajustar recursos a la demanda, incluida la reducción.

| Servicio | Qué administra el usuario normalmente | Ejemplo |
|---|---|---|
| IaaS | Sistema operativo invitado, software, datos y reglas de red que le corresponden | Alquilar una VM y parchear Linux |
| PaaS | Código, configuración de aplicación y datos sobre plataforma gestionada | Publicar una API sin administrar el sistema base |
| SaaS | Usuarios, permisos, configuración disponible y uso de los datos | Utilizar correo alojado como aplicación terminada |

Una nube **privada** está dedicada a una organización y puede estar fuera de sus instalaciones. Una **pública** la ofrece un proveedor para uso abierto a múltiples clientes. Una **híbrida** integra infraestructuras de nube distintas que conservan identidad propia y permiten portabilidad de aplicaciones o datos. NIST incluye también **comunitaria** para organizaciones con intereses comunes. Contratar dos proveedores sin integración no basta para deducir una nube híbrida. Un proveedor público puede alojar datos privados.

**Caso de cierre.** La AGE mantiene una nube privada y traslada picos de procesamiento a una PaaS pública integrada. Es un despliegue híbrido y el componente de ejecución es PaaS. Si pasa a contratar máquinas que debe parchear cambia a IaaS aunque el despliegue siga híbrido. Si consume una aplicación completa de correo cambia el servicio a SaaS. El cliente sigue siendo responsable de asignar bien permisos y proteger sus datos.

**Repaso histórico.** En el test de 2018, preguntas 77 a 79, IMAPS usa 993, ActiveSync emplea WBXML y POP3 devuelve el total de mensajes y octetos mediante STAT. RETR recupera uno y LIST enumera tamaños. En el supuesto IV de ese año, docker ps lista los activos, docker stop solicita una parada ordenada, docker search busca en el registro y MX identifica el destino de correo. En el de 2025, docker kill envía por defecto la señal de terminación inmediata, docker rm retira una instancia detenida y docker pull descarga imágenes.

**Fuentes.** [SMTP](https://www.rfc-editor.org/rfc/rfc5321) · [Envío y acceso seguros](https://www.rfc-editor.org/rfc/rfc8314) · [Postfix](https://www.postfix.org/postconf.5.html) · [Docker](https://docs.docker.com/reference/cli/docker/container/run/) · [Componentes de Kubernetes](https://kubernetes.io/docs/concepts/overview/components/) · [Service](https://kubernetes.io/docs/concepts/services-networking/service/) · [NIST SP 800-145](https://csrc.nist.gov/pubs/sp/800/145/final).

## Caso resuelto · Correo en dos dispositivos

**Pregunta.** Una persona organiza el correo en carpetas desde el móvil y quiere reproducir la misma estructura en el portátil. ¿Qué protocolos y puertos elegirías con TLS implícito para acceso y envío autenticado?

**Razonamiento.** Para acceso, IMAP sobre 993 permite mantener las carpetas en el servidor. Para envío desde el cliente, SMTP de presentación con TLS implícito usa 465. POP3 con copia en servidor no sincroniza la organización de las carpetas.

**Si cambia el enunciado.** Si el enunciado dice STARTTLS de presentación, busca 587. Si trata del intercambio entre servidores de distintos dominios, piensa en SMTP sobre 25 y en el registro DNS MX.
