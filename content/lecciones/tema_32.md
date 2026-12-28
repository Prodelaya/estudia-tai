# Seguridad de redes, acceso remoto y puesto de usuario

**IV.9 · Síntesis de primera vuelta.** Lee un apartado, explica el ejemplo con tus palabras y responde sin mirar las soluciones. La elección del supuesto II + III deja este tema para el test.

## Perímetro y segmentación

**Ubicar controles.** Un cortafuegos filtra tráfico con una política. Un cortafuegos con estado recuerda conexiones. Un proxy inverso recibe solicitudes en nombre de servidores. Un WAF se especializa en tráfico de aplicaciones web. Una DMZ permite separar servicios expuestos de la red interna. Colocar un servidor web en una DMZ no le da permiso general para acceder a las bases de datos.

Un IDS detecta y alerta. Un IPS puede intervenir en línea para bloquear. Un sistema señuelo o honeypot se aísla y monitoriza. Un SIEM centraliza y correlaciona eventos. No confundas detección, prevención, respuesta y recuperación. En preguntas sobre productos concretos comprueba la ficha vigente del organismo.

**Comprueba tu comprensión.** Se desea ubicar un servidor público en una zona separada de la red interna. ¿Qué diseño corresponde?

## Acceso remoto y VPN

**Distinguir alcance y protección.** Una VPN puede unir dos sedes o un cliente remoto y la red corporativa. IPsec opera en la capa IP. En modo túnel encapsula el paquete IP original y añade una cabecera exterior. En transporte conserva la cabecera IP original y protege principalmente la carga. Existen además soluciones de acceso remoto basadas en TLS. El túnel completo y el dividido se distinguen por el tráfico que se encamina hacia la organización.

Una VPN no sustituye la identificación del usuario ni la autorización por recurso. Combina autenticación multifactor, actualización del equipo, privilegio mínimo y registro. Un portal cautivo controla el acceso inicial a una red. Por sí mismo no cifra todo el tráfico posterior.

**Comprueba tu comprensión.** Dos sucursales conectan sus redes mediante sendas pasarelas. ¿Qué modalidad describe el caso?

## Seguridad del puesto

**Del aviso a la recuperación.** Separa parches de sistema y aplicaciones, gestión de privilegios, cifrado de dispositivo, protección del puesto y copias recuperables. Un EDR recoge telemetría y facilita detectar e investigar incidentes en equipos finales. Un antivirus y un cortafuegos local tienen cometidos complementarios.

Ante indicios de incidente, sigue el procedimiento de la organización, comunica por el canal establecido y conserva evidencias. Un mensaje que imita a un remitente para inducir una acción puede ser phishing. Verifica las solicitudes por un canal independiente. La autenticación multifactor combina categorías diferentes de factores.

**Comprueba tu comprensión.** ¿Qué herramienta está centrada en detección y respuesta en dispositivos finales?

## Fuentes y consulta

- [Arquitectura IPsec](https://www.rfc-editor.org/rfc/rfc4301)
- [Esquema Nacional de Seguridad](https://www.boe.es/buscar/act.php?id=BOE-A-2022-7191)
- [NIST, arquitectura de confianza cero](https://csrc.nist.gov/pubs/sp/800/207/final)
