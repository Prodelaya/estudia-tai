# Administración de redes locales y monitorización

**IV.4 · Síntesis de primera vuelta.** Lee un apartado, explica el ejemplo con tus palabras y responde sin mirar las soluciones. La elección del supuesto II + III deja este tema para el test.

## Directorio y permisos

**Control de acceso.** Un directorio como Active Directory Domain Services almacena objetos de usuarios, grupos y equipos. LDAP permite consultar y modificar entradas en un directorio. Kerberos proporciona autenticación mediante tickets. DNS localiza servicios. Las unidades organizativas permiten delegación y aplicar directivas. Los grupos de seguridad sirven para conceder permisos.

Para una carpeta compartida organiza permisos por grupos y roles, revisa las pertenencias y comprueba permisos efectivos. Al acceder por red intervienen los permisos del recurso compartido y los del sistema de archivos. Las políticas MDM gestionan dispositivos móviles, inventario y cumplimiento. No confundas el directorio con la consola de administración de equipos.

**Comprueba tu comprensión.** ¿Qué protocolo de aplicación permite buscar entradas de un directorio por atributos?

## SNMP y monitorización

**Leer un contador.** En SNMP un gestor consulta a agentes. La MIB organiza los objetos administrados y un OID los identifica. GET consulta una instancia, GETNEXT recorre el siguiente identificador, GETBULK recupera conjuntos y SET solicita un cambio. Un trap es una notificación sin confirmación y un inform requiere confirmación. Se emplean habitualmente UDP 161 para consultas y 162 para notificaciones.

La gestión FCAPS agrupa fallos, configuración, contabilidad, rendimiento y seguridad. Distingue un contador acumulativo de una medida instantánea. Calcula la tasa dividiendo el incremento entre el intervalo, vigilando reinicios y desbordamientos. Un panel como Datadog puede relacionar métricas, registros y trazas.

**Comprueba tu comprensión.** Un agente necesita una confirmación de su notificación SNMP. ¿Qué operación corresponde?

## Control de tráfico

**Interpretar una gráfica.** El caudal es el volumen transmitido por unidad de tiempo. La latencia mide retardo. El jitter mide variación del retardo. En voz importa evitar esa variación además de controlar pérdidas. Diferencia monitorización de contadores, análisis de flujos y registro de eventos.

La clasificación agrupa tráfico. El marcado identifica su clase. La planificación de colas decide el orden de salida. El modelado o shaping retiene tráfico temporalmente para ajustarlo a una tasa. El policing puede descartar o remarcar el exceso. Una VLAN separa dominios de difusión, sin garantizar ancho de banda.

**Comprueba tu comprensión.** ¿Qué medida explica que unos paquetes de audio lleguen con retardos muy distintos?

## Fuentes y consulta

- [SNMP, arquitectura](https://www.rfc-editor.org/rfc/rfc3411)
- [Operaciones SNMP](https://www.rfc-editor.org/rfc/rfc3416)
- [LDAP](https://www.rfc-editor.org/rfc/rfc4511)
