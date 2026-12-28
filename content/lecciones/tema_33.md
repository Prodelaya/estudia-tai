# Redes locales, transmisión, acceso e interconexión

**IV.10 · Síntesis de primera vuelta.** Lee un apartado, explica el ejemplo con tus palabras y responde sin mirar las soluciones. La elección del supuesto II + III deja este tema para el test.

## Topologías y transmisión

**Estructura física y lógica.** En bus se comparte un medio lineal. Los terminadores de un bus coaxial reducen reflexiones en sus extremos. En estrella cada equipo se conecta al punto central. En anillo se cierra un recorrido entre nodos. Una malla completa de n nodos tiene n(n−1)/2 enlaces bidireccionales. SOHO designa redes de pequeña oficina u oficina en casa.

Simplex transmite en un sentido. Semidúplex permite ambos sentidos por turnos. Dúplex completo permite ambos simultáneamente. Latencia y caudal no son intercambiables. Un canal de 1 Gbit/s transporta en teoría 125 MB/s antes de descontar sobrecargas, usando unidades decimales.

**Comprueba tu comprensión.** ¿Cuántos enlaces bidireccionales requiere una malla completa de seis nodos?

## Ethernet y acceso al medio

**Cuándo hay colisiones.** Ethernet clásico sobre medio compartido y semidúplex emplea CSMA/CD, con detección de colisiones. Ethernet conmutado dúplex completo no necesita ese mecanismo. Wi-Fi emplea CSMA/CA, que intenta evitarlas. En el acceso por paso de testigo se espera el turno de transmisión.

La dirección MAC común ocupa 48 bits. La carga útil IP habitual en Ethernet sin tramas ampliadas llega a 1500 bytes. Las jumbo frames admiten tamaños mayores, frecuentemente en torno a 9000 bytes de MTU, pero requieren compatibilidad en el recorrido. PoE combina alimentación y datos sobre cable Ethernet compatible. Diferencia el equipo que suministra energía del que la recibe.

**Comprueba tu comprensión.** ¿En qué caso se usa CSMA/CD como mecanismo de acceso?

## Conmutación, VLAN y redundancia

**Seguir una trama.** El repetidor regenera señales. El concentrador replica bits. Un puente o switch aprende direcciones MAC de origen y reenvía según el destino. Un router interconecta redes IP. El punto de acceso conecta estaciones inalámbricas a una red. El switch separa dominios de colisión, pero un dominio de difusión puede abarcar varios puertos.

Una VLAN delimita un dominio de difusión. IEEE 802.1Q identifica VLAN en enlaces etiquetados. Para comunicar VLAN diferentes se requiere encaminamiento de capa 3. STP evita bucles lógicos en topologías redundantes. RSTP, originalmente IEEE 802.1w, acelera la convergencia. LACP coordina agregación de enlaces. No confundas evitar un bucle con sumar capacidad.

**Comprueba tu comprensión.** ¿Qué estándar permite identificar la VLAN de una trama etiquetada en un enlace troncal?

## Fuentes y consulta

- [Grupo IEEE 802.1](https://1.ieee802.org/)
- [Grupo IEEE 802.3](https://www.ieee802.org/3/)
- [Grupo IEEE 802.11](https://www.ieee802.org/11/)
