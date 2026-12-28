# Administración de bases de datos, almacenamiento y virtualización

**IV.2 · Síntesis de primera vuelta.** Lee un apartado, explica el ejemplo con tus palabras y responde sin mirar las soluciones. La elección del supuesto II + III deja este tema para el test.

## Administración y almacenamiento

**Separar fichero y bloque.** El administrador de bases de datos asigna permisos y cuotas, vigila planes de ejecución, bloqueos y espacio, mantiene índices y estadísticas y comprueba la recuperación. Ante una consulta lenta, compara el plan, la selectividad y las lecturas antes de crear índices. Cada índice añade coste a la escritura. Un registro de transacciones permite rehacer cambios confirmados según la política del motor.

DAS se conecta directamente al equipo. NAS ofrece ficheros mediante protocolos como NFS o SMB. Una SAN proporciona conectividad para almacenamiento, normalmente de bloques mediante Fibre Channel o iSCSI. En un volumen de bloques el sistema cliente puede gestionar el sistema de archivos. Una cabina puede presentar varios volúmenes lógicos sobre discos compartidos.

**Comprueba tu comprensión.** Un cliente ve un volumen iSCSI y puede formatearlo. ¿Qué recibe?

## RAID y disponibilidad

**Discos de igual tamaño.** Con n discos de capacidad C, RAID 0 distribuye datos y ofrece nC sin tolerancia a fallos. RAID 1 en pareja mantiene dos copias y ofrece C. RAID 5 distribuye paridad simple, admite un fallo y ofrece (n−1)C. RAID 6 usa doble paridad, admite dos y ofrece (n−2)C. RAID 10 distribuye entre espejos y ofrece nC/2 en parejas.

Con seis discos de 4 TB, RAID 6 proporciona 16 TB nominales antes de formato. RAID 10 ofrece 12 TB y puede sobrevivir a varias averías si queda un miembro de cada pareja. El borrado accidental se replica en el espejo. La redundancia no conserva por sí misma versiones recuperables.

**Comprueba tu comprensión.** Con cinco discos de 2 TB en RAID 5, ¿qué capacidad nominal queda para datos?

## Copias y recuperación

**Recomponer una cadena.** Una copia completa sirve de base. La incremental guarda cambios desde la copia de referencia precedente, normalmente la última incremental o completa. La diferencial acumula cambios desde la última completa. Para recuperar un jueves con completa del domingo e incrementales diarios se aplican todas hasta el jueves. Con diferenciales se usa la última diferencial tras la completa.

Una instantánea puede depender del almacenamiento original. La regla 3-2-1 propone tres copias de los datos, en dos tipos de soporte y una fuera de la ubicación. RPO mide pérdida temporal de datos tolerable. RTO indica tiempo objetivo para recuperar el servicio. Verifica ambos con restauraciones de prueba. En Oracle RMAN distingue listar los nombres de scripts almacenados de mostrar el contenido de uno.

**Comprueba tu comprensión.** Si se tolera perder como máximo el trabajo de los últimos 15 minutos, ¿qué se está fijando?

## Virtualización

**Qué se abstrae.** El hipervisor de tipo 1 funciona sobre el hardware, como VMware ESXi. El de tipo 2 funciona sobre un sistema anfitrión, como VirtualBox en su uso habitual. Cada máquina virtual puede tener su propio sistema invitado. Un contenedor comparte el núcleo del sistema que lo ejecuta. En VDI los escritorios se ejecutan en infraestructura central y los usuarios acceden remotamente.

La virtualización de almacenamiento agrupa recursos físicos y presenta volúmenes lógicos. El aprovisionamiento fino asigna capacidad física según se usa. Vigila el espacio real porque la suma de las capacidades prometidas puede superarlo.

**Comprueba tu comprensión.** ¿Cómo se denomina el alojamiento centralizado de escritorios virtuales accesibles en remoto?

## Fuentes y consulta

- [NIST SP 800-34 Rev. 1](https://csrc.nist.gov/pubs/sp/800/34/r1/final)
- [NIST SP 800-125](https://csrc.nist.gov/pubs/sp/800/125/final)
