# Tema 10. Informática básica: representación de la información y arquitectura de ordenadores

> **Con el formato de 2026** (tema II.1 del BOE): unas 2,4 preguntas de test y 1,4 del supuesto de los bloques II y III; unos 5,0 puntos esperados sobre 100 (con el formato anterior, 1,6). El reparto del supuesto entre bloques es una estimación, porque el BOE no lo fija. El párrafo siguiente describe el peso histórico.

Peso en el examen: unas **2,5 preguntas de test** por convocatoria y, hasta 2026, **ninguna de supuesto**. Hay **36 preguntas históricas** entre 2007 y 2026, todas de test. Se concentran en tres zonas. La primera son los **sistemas de numeración**: conversiones entre binario, octal, decimal y hexadecimal, operaciones lógicas y unidades de medida (unas 12). La segunda es la **CPU**: unidad de control, ALU, registros, Von Neumann frente a Harvard y CISC frente a RISC (unas 14). La tercera son la **memoria y la placa base**: tipos de RAM y ROM, caché, factores de forma, BIOS y CMOS (unas 10). Desde 2026 el tema entra también en el supuesto (bloques II y III), donde encajan bien los cálculos: conversiones, complemento a 2, codificación de caracteres o capacidad direccionable.

## Cómo lo preguntan

- **Conversión directa**: decimal 34 a octal (2008), binario 10100101 a hexadecimal (2016), hexadecimal 1C9 a decimal (2017).
- **Comparar números en bases distintas**: «cuál es el menor» entre hexadecimal, octal, decimal y binario (2016). Se pasan todos a decimal.
- **Operaciones lógicas**: XOR de 6 y 5 en binario (2007) y funciones lógicas con a = 0 y b = 1 (2018).
- **Unidades**: nibble (2015), orden de petabyte a yottabyte (2015), exabyte (2016 y 2018), suma de capacidades (2015) y palabras que son números hexadecimales válidos (2024).
- **Registros y unidades de la CPU**: contador de programa (2017), registro de instrucción (2015 y extraordinario de 2026), ALU y sus operandos (2015 y 2022), unidad de control en Von Neumann (2008 y 2016).
- **Arquitecturas**: CISC (2022), ARM (2019), Harvard (2019), taxonomía de Flynn (2024) y multinúcleo (2016).
- **Memoria**: tipos de ROM (2017), flash (2008), RAM estática (2016), CMOS (2016) y nivel de caché (2025).
- **Rendimiento**: FLOPS y megaflops (2007 y 2017).
- **Placa base y buses**: microATX (2017), componentes que no van en la placa (2018), bus del sistema (2025) y técnicas de E/S (2008).

## Sistemas de información: elementos, características y funciones

Un **sistema de información** (SI) es un conjunto de elementos que se relacionan para recoger, procesar, almacenar y distribuir información que apoya las operaciones y las decisiones de una organización. No es lo mismo que un sistema informático: el sistema informático es su parte tecnológica.

**Elementos constitutivos**:

| Elemento | Qué es | Ejemplo |
|---|---|---|
| Hardware | Equipos físicos | Servidores, puestos, red |
| Software | Programas: de sistema y de aplicación | Sistema operativo, ERP |
| Datos | Hechos en bruto que se almacenan | Registros de una base de datos |
| Procedimientos | Normas y métodos de uso | Manual de alta de expedientes |
| Personas | Usuarios y personal técnico | Tramitadores, administradores |
| Comunicaciones | Redes que conectan los elementos | LAN, Internet, Red SARA |

**Funciones básicas**: **entrada** (captura de datos), **proceso** (transformar datos en información), **almacenamiento**, **salida** (distribuir la información) y **control o retroalimentación** (comparar resultados y corregir).

**Jerarquía DIKW**: datos → información (datos con contexto y significado) → conocimiento (información interpretada y aplicada) → sabiduría.

**Características de la información útil**: precisa, completa, oportuna (a tiempo), relevante, verificable, accesible y segura (confidencialidad, integridad y disponibilidad).

**Tipos de SI según el nivel que apoyan**:

- **TPS** (sistemas de procesamiento de transacciones): nivel operativo; registran las operaciones del día a día.
- **MIS** (sistemas de información de gestión): nivel táctico; informes periódicos.
- **DSS** (sistemas de apoyo a la decisión): análisis y simulación para decisiones semiestructuradas.
- **EIS/ESS** (sistemas para la dirección): cuadros de mando de alto nivel.
- **Integrados**: ERP (planificación de recursos), CRM (relación con clientes) y SCM (cadena de suministro).

La inteligencia de negocio, los cuadros de mando y OLTP frente a OLAP están en el tema II.6.

## Representación de la información

### Unidades

- **Bit**: la unidad mínima de información (0 o 1).
- **Nibble** (cuarteto): 4 bits, es decir, un dígito hexadecimal. **Cuatro nibbles = 16 bits = 2 bytes**.
- **Byte** (octeto): 8 bits.
- **Palabra**: el número de bits que la CPU procesa de una vez (16, 32 o 64). Depende de la arquitectura.

**Prefijos decimales (SI) y binarios (IEC)**:

| SI (potencias de 10) | Valor | IEC (potencias de 2) | Valor |
|---|---|---|---|
| kilobyte (kB) | 10³ | kibibyte (KiB) | 2¹⁰ = 1.024 |
| megabyte (MB) | 10⁶ | mebibyte (MiB) | 2²⁰ |
| gigabyte (GB) | 10⁹ | gibibyte (GiB) | 2³⁰ |
| terabyte (TB) | 10¹² | tebibyte (TiB) | 2⁴⁰ |
| petabyte (PB) | 10¹⁵ | pebibyte (PiB) | 2⁵⁰ |
| exabyte (EB) | 10¹⁸ | exbibyte (EiB) | 2⁶⁰ |
| zettabyte (ZB) | 10²¹ | zebibyte (ZiB) | 2⁷⁰ |
| yottabyte (YB) | 10²⁴ | yobibyte (YiB) | 2⁸⁰ |
| ronnabyte (RB) | 10²⁷ | — | — |
| quettabyte (QB) | 10³⁰ | — | — |

Regla para el orden: **kilo, mega, giga, tera, peta, exa, zetta, yotta**, y desde 2022 ronna y quetta. Cada paso multiplica por 1.000 (o por 1.024 en IEC). Por eso **1 EB = 1.000 PB** y 1 PB = 1.000 TB.

En el examen, si no dice otra cosa, la tradición del INAP es **1 KB = 1.024 bytes** (por ejemplo: 1 GB + 1 MB = 1.025 MB, pregunta de 2015). El SI usa 1.000: por eso un disco vendido como 1 TB (10¹² bytes) aparece en Windows como unos 931 «GB», que en realidad son GiB (10¹² / 2³⁰ ≈ 931,3).

### Sistemas de numeración posicionales

Un número en base *b* vale la suma de cada dígito por *b* elevado a su posición, contando desde 0 por la derecha.

| Base | Dígitos | Uso |
|---|---|---|
| 2, binario | 0–1 | Hardware |
| 8, octal | 0–7 | Permisos Unix (chmod 755) |
| 10, decimal | 0–9 | Uso humano |
| 16, hexadecimal | 0–9, A–F | Direcciones de memoria, colores, MAC, IPv6 |

**De cualquier base a decimal**: se multiplica cada dígito por su peso.

- 1C9₁₆ = 1·256 + 12·16 + 9 = 256 + 192 + 9 = **457**.
- 1226₈ = 1·512 + 2·64 + 2·8 + 6 = **662**.
- 1010110100₂ = 512 + 128 + 32 + 16 + 4 = **692**.

**De decimal a otra base**: se divide sucesivamente por la base y se leen los restos de abajo arriba.

- 34 entre 8 da 4 y resto **2**; 4 entre 8 da 0 y resto **4**. Resultado: **42₈**.

**Entre binario, octal y hexadecimal**: se agrupan los bits sin pasar por decimal. En octal van de 3 en 3 y en hexadecimal de 4 en 4, siempre desde la derecha.

- 1010 0101₂ = A5₁₆.
- 101 110₂ = 56₈.

**Potencias de 2 que conviene saber**: 2⁴ = 16, 2⁸ = 256, 2¹⁰ = 1.024, 2¹⁶ = 65.536, 2²⁰ ≈ 1 millón, 2³² ≈ 4.300 millones.

**Palabras hexadecimales válidas**: solo pueden contener 0–9 y A–F. ACCEDA lo es; BECADAS no (lleva S), CEGADA tampoco (lleva G) y EBOCA tampoco (O no es un cero).

### Aritmética binaria

- **Suma**: 0+0 = 0; 0+1 = 1; 1+1 = 10 (se escribe 0 y se lleva 1); 1+1+1 = 11.
- **Resta en complemento a 2**: A − B = A + C2(B). El acarreo que sale del último bit se descarta.
- **Desbordamiento (overflow)**: ocurre cuando dos números del mismo signo dan un resultado de signo contrario. En la CPU lo indica el flag V (overflow); el flag C (carry) señala el acarreo sin signo.

### Enteros con signo

| Representación | Cómo se obtiene el negativo | Rango con n bits | Ceros |
|---|---|---|---|
| Signo y magnitud | Bit de signo a 1 | −(2ⁿ⁻¹−1) a +(2ⁿ⁻¹−1) | Dos (+0 y −0) |
| Complemento a 1 (C1) | Se invierten todos los bits | −(2ⁿ⁻¹−1) a +(2ⁿ⁻¹−1) | Dos |
| **Complemento a 2 (C2)** | C1 + 1 | **−2ⁿ⁻¹ a +2ⁿ⁻¹−1** | **Uno** |
| Exceso a K (sesgo) | Se suma K al valor | Depende de K | Uno |

Con 8 bits en C2 el rango va de **−128 a +127**. Ejemplo: −5 en C2 de 8 bits es 00000101 → (invertir) 11111010 → (+1) **11111011**.

Truco: para pasar de binario en C2 a decimal, el bit de mayor peso vale negativo. 11111011 = −128 + 64 + 32 + 16 + 8 + 2 + 1 = −5.

Los ordenadores actuales usan **C2 para los enteros** porque la suma y la resta usan el mismo circuito y solo hay un cero.

### Coma flotante IEEE 754

Un número se guarda como **signo, exponente sesgado y mantisa** (fracción con un 1 implícito delante): valor = (−1)^s · 1,f · 2^(e − sesgo).

| Formato | Bits | Signo | Exponente | Mantisa | Sesgo |
|---|---|---|---|---|---|
| Media precisión (binary16) | 16 | 1 | 5 | 10 | 15 |
| **Simple precisión (binary32, float)** | 32 | 1 | **8** | **23** | **127** |
| **Doble precisión (binary64, double)** | 64 | 1 | **11** | **52** | **1023** |

Valores especiales: un exponente todo a 0 con mantisa 0 representa **±0**; todo a 0 con mantisa distinta de 0, los **subnormales**; todo a 1 con mantisa 0, **±infinito**; todo a 1 con mantisa distinta de 0, **NaN**. En aprendizaje automático se usan también bfloat16 (1, 8 y 7 bits) y FP8.

Consecuencia práctica: 0,1 no tiene representación exacta en binario, así que 0,1 + 0,2 ≠ 0,3 en casi todos los lenguajes. Para importes se usan tipos decimales (BigDecimal en Java, decimal en C# y NUMERIC en SQL).

### BCD y orden de bytes

- **BCD** (decimal codificado en binario): cada cifra decimal va en 4 bits. 59 = 0101 1001. Desperdicia combinaciones (de 1010 a 1111), pero evita errores de redondeo en sistemas contables.
- **Endianness**: **little-endian** guarda primero el byte menos significativo (x86, y ARM en su modo habitual); **big-endian**, el más significativo. Big-endian es el «orden de red» de los protocolos TCP/IP.

### Códigos de caracteres

| Código | Bits | Notas |
|---|---|---|
| **ASCII** | **7** (128 caracteres) | 0–31 de control; espacio = 32; '0' = 48 (0x30); 'A' = 65 (0x41); 'a' = 97 (0x61) |
| ASCII extendido, ISO-8859-1 (Latin-1), ISO-8859-15, Windows-1252 | 8 (256) | Añaden ñ y acentos; la ISO-8859-15 y la Windows-1252 incluyen el € |
| EBCDIC | 8 | IBM mainframe; no es compatible con ASCII |
| **Unicode** | — | Un **punto de código** por carácter, de U+0000 a **U+10FFFF** (17 planos de 65.536). Es un repertorio, no una codificación |
| **UTF-8** | **1 a 4 bytes** | Compatible con ASCII (los 128 primeros ocupan 1 byte). El más usado en la web |
| UTF-16 | 2 o 4 bytes | Pares sustitutos (surrogates) fuera del plano básico. Lo usan Java, .NET y JavaScript internamente |
| UTF-32 | 4 bytes fijos | Acceso directo, pero ocupa mucho |

**Cuántos bytes ocupa en UTF-8**: los caracteres de U+0000 a U+007F ocupan 1 byte; de U+0080 a U+07FF, 2 bytes (ñ, á, ç); de U+0800 a U+FFFF, 3 bytes (€, la mayoría de los caracteres asiáticos); y desde U+10000, 4 bytes (emojis).

- «ñ» es U+00F1, que en UTF-8 son 2 bytes: **C3 B1**.
- «€» es U+20AC, que en UTF-8 son 3 bytes: **E2 82 AC**.
- «Año» ocupa 4 bytes en UTF-8 y 3 en ISO-8859-1.

El **BOM** (EF BB BF en UTF-8) es una marca opcional al principio del fichero. Ver «Ã±» en lugar de «ñ» indica un texto en UTF-8 leído como Latin-1 (*mojibake*).

### Detección y corrección de errores

- **Paridad**: se añade un bit para que el número de unos sea par (o impar). Detecta un número impar de bits erróneos, pero no corrige.
- **Suma de comprobación (checksum)**: la usan las cabeceras de IP, TCP y UDP.
- **CRC** (código de redundancia cíclica): división polinómica. Detecta ráfagas de errores; lo usan Ethernet (CRC-32), ZIP y PNG.
- **Código Hamming**: con distancia mínima d **detecta d − 1 errores y corrige ⌊(d − 1)/2⌋**. Hamming(7,4) corrige 1 bit. Es la base de la memoria **ECC** de los servidores (SECDED: corrige 1 bit y detecta 2).

### Álgebra de Boole y puertas lógicas

| A | B | AND | OR | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

- **XOR** da 1 cuando los bits son distintos. 6 XOR 5 = 110 ⊕ 101 = **011** (3). Sirve para comparar, para el cifrado de flujo y para la paridad de RAID 5.
- **NOT** invierte. NAND y NOR son **puertas universales**: con cualquiera de ellas se construye todo lo demás.
- **Leyes de De Morgan**: ¬(A ∧ B) = ¬A ∨ ¬B; ¬(A ∨ B) = ¬A ∧ ¬B.
- Otras propiedades: A ∨ 1 = 1; A ∧ 0 = 0; A ∨ ¬A = 1; A ⊕ A = 0; A ⊕ 0 = A.
- **Máscaras de bits**: con AND se ponen bits a 0 o se extraen (como en las máscaras de subred), con OR se ponen a 1 y con XOR se invierten.

## Comunicación de la información

El modelo de Shannon tiene estos elementos: **fuente, emisor (transmisor), canal, receptor y destino**, más el **ruido**, que altera el mensaje. Para entenderse, emisor y receptor comparten un **código** y un **protocolo**.

- **Modos**: **símplex** (en un sentido, como la radiodifusión), **semidúplex** (en los dos sentidos, pero alternos, como un walkie-talkie) y **dúplex** (simultáneo, como el teléfono o Ethernet conmutada).
- **Serie o paralelo**: en serie va un bit tras otro por la misma línea (USB, SATA, PCIe); en paralelo, varios bits a la vez (PATA, el antiguo puerto de impresora). Hoy dominan los buses serie de alta velocidad, porque en paralelo la sincronización entre líneas (skew) limita la frecuencia.
- **Síncrona o asíncrona**: la síncrona comparte reloj; la asíncrona usa bits de inicio y parada (como el puerto RS-232).
- **Baudio y bit/s**: los baudios son símbolos por segundo. bit/s = baudios × log₂(número de niveles). Por ejemplo, 2.400 baudios con 16 niveles son 9.600 bit/s.

Los medios de transmisión y las redes son de los temas IV.6 y IV.10.

## Arquitectura de ordenadores

### Von Neumann y Harvard

**Arquitectura Von Neumann (1945)**: un **programa almacenado** en la **misma memoria que los datos**, ejecutado secuencialmente. Sus partes son:

- **CPU**, formada por la **unidad de control (UC)**, la **unidad aritmético-lógica (ALU)** y los **registros**.
- **Memoria principal**, que guarda instrucciones y datos.
- **Unidades de entrada y salida**.
- **Buses**, que las interconectan.

Su limitación es el **cuello de botella de Von Neumann**: instrucciones y datos compiten por el mismo bus y la misma memoria.

**Arquitectura Harvard**: **memorias y buses separados para instrucciones y para datos**, de modo que se puede leer una instrucción y un dato a la vez. La usan los DSP y los microcontroladores (AVR de Arduino, PIC). Las CPU actuales son **Harvard modificada**: la caché L1 está separada en instrucciones (L1i) y datos (L1d), pero la memoria principal es única.

### La CPU por dentro

- **Unidad de control (UC)**: **lee las instrucciones de la memoria, las decodifica y genera las señales de control** que coordinan la ALU, los registros, la memoria y la E/S. Supervisa las transferencias y le dice a la ALU qué operación hacer. Puede estar **cableada** (más rápida, típica de RISC) o **microprogramada** (típica de CISC).
- **ALU**: hace las operaciones aritméticas (suma, resta y, en las modernas, multiplicación) y lógicas (AND, OR, NOT, XOR, desplazamientos). Sus entradas son **operandos** y su salida, el resultado y los indicadores. La FPU se encarga de la coma flotante.
- **Registros**: memorias rapidísimas dentro de la CPU.

| Registro | Contiene |
|---|---|
| **Contador de programa (PC)** | La **dirección** de la **siguiente instrucción** a ejecutar (IP o RIP en x86) |
| **Registro de instrucción (IR)** | **La instrucción que se está ejecutando** |
| MAR (registro de dirección de memoria) | La dirección a la que se va a acceder |
| MDR o MBR (registro de datos o *buffer*) | El dato leído o por escribir |
| Acumulador | El operando y el resultado de la ALU (en las arquitecturas de acumulador) |
| Registro de estado (flags, PSW) | Los indicadores: cero (Z), acarreo (C), signo (N o S), desbordamiento (V u O) e interrupciones |
| Puntero de pila (SP) | La cima de la pila |
| Registros de propósito general | Los datos y direcciones de trabajo (RAX… en x86-64; de X0 a X30 en ARM64) |

**Ciclo de instrucción**:

1. **Búsqueda** (*fetch*): MAR ← PC; se lee la memoria; IR ← instrucción; se incrementa el PC.
2. **Decodificación** (*decode*): la UC interpreta el código de operación.
3. **Ejecución** (*execute*): la ALU opera y, si hace falta, se leen operandos.
4. **Escritura** (*write-back*): el resultado se guarda en un registro o en memoria.
5. Al terminar, se **comprueba si hay interrupciones**.

### CISC y RISC

| | CISC | RISC |
|---|---|---|
| Juego de instrucciones | Amplio, complejo, de longitud variable | **Reducido**, simple, de longitud fija |
| Unidad de control | **Microprogramada** (característica esencial) | Cableada |
| Acceso a memoria | Muchas instrucciones operan sobre memoria | Solo *load* y *store* (arquitectura carga-almacenamiento) |
| Registros | Pocos | Muchos |
| Ciclos por instrucción | Varios | ~1, gracias a la segmentación |
| Ejemplos | x86 y x86-64 (Intel, AMD) | **ARM** (móviles, Apple M), RISC-V (abierto), MIPS, SPARC, PowerPC |

Los x86 modernos son CISC por fuera, pero traducen internamente cada instrucción a **microoperaciones** de tipo RISC. **ARM domina en smartphones y tabletas**, por su eficiencia energética, y cada vez más en portátiles y servidores (AWS Graviton). **RISC-V** es una arquitectura de conjunto de instrucciones (ISA) abierta y sin licencias.

### Paralelismo

- **Segmentación (pipeline)**: solapa las fases de varias instrucciones. Sus riesgos son los de datos, los de control (saltos, que se mitigan con la predicción de saltos) y los estructurales.
- **Superescalar**: varias unidades de ejecución lanzan más de una instrucción por ciclo; puede añadir ejecución fuera de orden.
- **Multinúcleo**: **varios núcleos (unidades de proceso completas) en un mismo chip** que ejecutan hilos o procesos de forma independiente y simultánea. Comparten normalmente la caché L3 y el acceso a la RAM, que es la misma para todos.
- **SMT o Hyper-Threading**: un núcleo físico ejecuta dos hilos, y el sistema operativo ve dos núcleos lógicos.
- **Arquitecturas híbridas**: núcleos de rendimiento (P-cores) y de eficiencia (E-cores), como en Intel desde Alder Lake o en ARM big.LITTLE.
- **GPU**: miles de núcleos sencillos para paralelismo de datos (SIMD/SIMT). **NPU**: acelerador de redes neuronales, medido en **TOPS** (billones de operaciones por segundo). Un «Copilot+ PC» exige una NPU de 40 TOPS o más.

**Taxonomía de Flynn (1966)**: clasifica las **computadoras según su paralelismo**, por el número de flujos de instrucciones y de datos.

| | Un flujo de datos | Varios flujos de datos |
|---|---|---|
| **Una instrucción** | **SISD**: monoprocesador Von Neumann clásico | **SIMD**: procesadores vectoriales, GPU, extensiones SSE, AVX y NEON |
| **Varias instrucciones** | **MISD**: rara; sistemas redundantes tolerantes a fallos | **MIMD**: multinúcleo, multiprocesadores, clústeres |

### Rendimiento

- **Frecuencia de reloj** (Hz, hoy GHz): ciclos por segundo. Por sí sola no compara procesadores distintos.
- **CPI** (ciclos por instrucción) e **IPC** (instrucciones por ciclo).
- **MIPS**: millones de instrucciones por segundo.
- **FLOPS**: operaciones de **coma flotante** por segundo. Es la **unidad de potencia de cálculo** del procesador: un **megaflop** equivale a un millón de operaciones de coma flotante por segundo; después vienen el gigaflop, el teraflop, el petaflop y el **exaflop**, la escala de los superordenadores de la lista TOP500 desde 2022.
- Tiempo de CPU = número de instrucciones × CPI / frecuencia.
- **Ley de Amdahl**: la mejora total está limitada por la parte que no se acelera. Aceleración = 1 / ((1 − p) + p/n). Si el 50 % del programa es paralelizable, con infinitos núcleos solo se va al doble.
- **Ley de Moore** (1965, revisada en 1975): el número de transistores de un chip se duplica aproximadamente **cada dos años**.

### Jerarquía de memoria

De más rápida, cara y pequeña a más lenta, barata y grande: **registros → caché L1 → L2 → L3 → RAM → SSD → HDD → cinta**. Funciona gracias al **principio de localidad**: la **temporal** (lo usado volverá a usarse) y la **espacial** (se usará lo que está cerca).

**Caché**:

- **L1**: dentro de **cada núcleo**, es la **más rápida y la más pequeña** (decenas de KiB), separada en instrucciones y datos.
- **L2**: normalmente una por núcleo, de cientos de KiB a pocos MiB.
- **L3**: **compartida** por todos los núcleos, de varios a decenas de MiB (como la 3D V-Cache de AMD).
- **L4**: poco frecuente (eDRAM en algunos Intel).
- **Correspondencia (mapeo)**: directa, totalmente asociativa o asociativa por conjuntos (de n vías).
- **Reemplazo**: LRU, FIFO o aleatorio.
- **Escritura**: *write-through* escribe a la vez en la caché y en la memoria; *write-back* escribe en memoria solo al desalojar el bloque (marcado con un bit de sucio).
- Tasa de acierto y tiempo medio de acceso: TMA = t_caché + tasa_fallo × penalización.

### Memoria principal: RAM

- **SRAM** (estática): hecha con biestables (6 transistores por bit), **no necesita refresco**, es rápida y cara. Se usa en la **caché**.
- **DRAM** (dinámica): un transistor y un condensador por bit, **necesita refresco**, es densa y barata. Se usa en la **memoria principal**.
- **SDRAM**: DRAM síncrona con el reloj del bus. **DDR** transfiere en los dos flancos del reloj.

| Tipo | Tensión | Contactos (DIMM) | Notas |
|---|---|---|---|
| DDR | 2,5 V | 184 | 2000 |
| DDR2 | 1,8 V | 240 | |
| DDR3 | 1,5 V (DDR3L: 1,35 V) | 240 | |
| DDR4 | 1,2 V | 288 | 2014 |
| **DDR5** | **1,1 V** | 288 | 2020; dos subcanales de 32 bits por módulo, ECC dentro del chip y gestión de energía (PMIC) en el propio módulo |

- Formatos: **DIMM** (sobremesa) y **SO-DIMM** (portátiles). **LPDDR** es la versión de bajo consumo, soldada en placa. **CAMM2** es el formato nuevo para portátiles.
- **Doble canal (dual channel)**: dos módulos iguales en canales distintos duplican el ancho del bus.
- **ECC**: corrige errores de 1 bit; se usa en servidores.
- **Memoria de vídeo**: GDDR6 y GDDR7 en las tarjetas gráficas; **HBM** (memoria apilada de gran ancho de banda) en los aceleradores de IA.
- **VRAM, RDRAM (Rambus), XDR, FPM y EDO** son DRAM antiguas, todas **dinámicas**. **NVRAM** es RAM **no volátil**: conserva los datos sin alimentación, con una batería (SRAM con pila) o con tecnología flash, FRAM o MRAM. En 2016 la clave oficial dio NVRAM como respuesta a «memoria estática de acceso aleatorio», por descarte: las otras tres opciones son DRAM.

### Memoria de solo lectura y flash

| Tipo | Escritura | Borrado |
|---|---|---|
| ROM (de máscara) | En fábrica | No se puede |
| **PROM** | El usuario, **una sola vez** (se queman fusibles) | No se puede |
| **EPROM** | Varias veces, con programador | Con **luz ultravioleta** (ventanilla de cuarzo), todo el chip |
| **EEPROM (E²PROM)** | Varias veces, **eléctricamente** | **Eléctricamente**, byte a byte, sin sacarla del circuito |
| **Flash** | Eléctricamente, por bloques | **Por bloques**, con un **número limitado de ciclos** |

- **Flash NOR**: permite acceso aleatorio y ejecutar código en el sitio. Se usa en firmware.
- **Flash NAND**: más densa y barata; se lee y escribe por páginas y se borra por bloques. Es la de los SSD, las tarjetas SD y los pendrives.
- La flash **no es volátil**, **permite escribir o borrar varias posiciones en una sola operación** (bloques) y tiene un **desgaste limitado** (desde unos 100.000 ciclos en SLC hasta unos 1.000 en QLC), que compensa la nivelación de desgaste (*wear leveling*).
- «EPPROM» no existe: es una errata trampa.

### Entrada y salida

| Técnica | Quién mueve los datos | Intervención de la CPU |
|---|---|---|
| **E/S programada (polling)** | La CPU, que consulta el estado del dispositivo en bucle | **La mayor** |
| **Por interrupciones** | La CPU, pero solo cuando el dispositivo avisa | Media |
| **DMA** | El controlador DMA transfiere directamente entre el dispositivo y la memoria | **La menor**: la CPU solo inicia la transferencia y recibe una interrupción al final |
| Canales y procesadores de E/S | Un procesador dedicado | Mínima (mainframes) |

**Modos de DMA**:

- **Ráfaga**: el controlador acapara el bus hasta terminar el bloque; es el más rápido, pero bloquea a la CPU.
- **Robo de ciclo**: toma el bus un ciclo cada vez, intercalado con la CPU.
- **Transparente**: usa solo los ciclos en que la CPU no usa el bus.

**Interrupciones**: hardware (IRQ) o software (excepciones y llamadas al sistema); enmascarables o no enmascarables (NMI). El **vector de interrupciones** apunta a la rutina de servicio (ISR).

### Buses

El **bus del sistema transfiere datos, direcciones y señales de control** entre la CPU, la memoria y la E/S. Tiene tres líneas lógicas:

- **Bus de datos**: su ancho (32 o 64 bits) es lo que se transfiere por ciclo.
- **Bus de direcciones**: su ancho fija la **memoria direccionable**, que es de 2ⁿ posiciones. Con 32 bits se direccionan **4 GiB**; por eso los sistemas de 32 bits no aprovechan más de 4 GB.
- **Bus de control**: lleva las señales de lectura y escritura, el reloj, las interrupciones y la petición y concesión del bus.

**Evolución**:

- El **FSB** (bus frontal) unía la CPU con el *northbridge*.
- Hoy el controlador de memoria está **dentro de la CPU**, que se conecta con el chipset mediante DMI (Intel) o enlaces propios (Infinity Fabric en AMD) y con otras CPU mediante UPI (antes QPI).
- **PCI Express (PCIe)**: enlaces serie punto a punto formados por **carriles** (x1, x4, x8 o x16), cada uno full-dúplex.

| Versión PCIe | Por carril y sentido (aprox.) | x16 |
|---|---|---|
| 3.0 (2010) | ~1 GB/s | ~16 GB/s |
| 4.0 (2017) | ~2 GB/s | ~32 GB/s |
| 5.0 (2019) | ~4 GB/s | ~64 GB/s |
| 6.0 (2022) | ~8 GB/s | ~128 GB/s |
| 7.0 (2025) | ~16 GB/s | ~256 GB/s |

Cada versión **duplica** la anterior. Las ranuras son compatibles hacia atrás y hacia delante, a la velocidad de la versión menor.

## Componentes internos de los equipos microinformáticos

### Placa base

**Factores de forma**:

| Formato | Tamaño máximo | Notas |
|---|---|---|
| E-ATX | 12 × 13 pulgadas | Estaciones y servidores |
| **ATX** | **12 × 9,6 pulgadas** (305 × 244 mm) | El estándar de Intel (1995) |
| **MicroATX** | **9,6 × 9,6 pulgadas** (244 × 244 mm) como máximo | **Deriva de ATX** y usa los mismos anclajes y la misma fuente; tiene menos ranuras |
| Mini-ITX | 17 × 17 cm | Equipos compactos, una ranura PCIe |

**Elementos de la placa**:

- **Zócalo** (*socket*) del procesador: LGA (los pines están en la placa; Intel LGA1700 y LGA1851, AMD AM5 que es LGA1718), PGA (los pines están en la CPU; AMD AM4) o BGA (soldado, en portátiles).
- **Chipset**: antes había *northbridge* (memoria y gráficos) y *southbridge* (E/S). Hoy queda un solo **PCH** (Intel) o chipset (AMD), porque el *northbridge* se integró en la CPU.
- **Ranuras de memoria** (DIMM), **ranuras PCIe**, conectores **M.2** (SSD NVMe por PCIe o SATA) y **SATA**.
- **Firmware**: BIOS o UEFI, guardado en una **flash** de la placa (antes, EEPROM).
- **Memoria CMOS** (RAM-CMOS): una pequeña RAM de bajo consumo alimentada por la **pila de botón (CR2032)** que guarda la **configuración** de la BIOS y el **reloj** en tiempo real. Si se agota la pila, se pierden la fecha y la configuración.
- Conectores del panel trasero (I/O shield), cabezales USB y de audio, alimentación ATX de 24 pines y EPS de 8 pines para la CPU.
- **TPM 2.0**: chip criptográfico (o firmware fTPM o PTT) que exige Windows 11; guarda claves para BitLocker y el arranque medido.

**No forman parte de la placa base**: los periféricos, la **fuente de alimentación** (es un componente aparte), los discos (que se conectan a ella) y el monitor.

### BIOS y UEFI

| | BIOS (heredada) | **UEFI** |
|---|---|---|
| Modo de la CPU | 16 bits, modo real | 32 o 64 bits |
| Tabla de particiones | MBR (discos de hasta 2 TiB, 4 particiones primarias) | **GPT** (más de 2 TiB, 128 particiones en Windows) |
| Arranque seguro | No | **Secure Boot** (firma de los cargadores) |
| Interfaz | Texto | Gráfica, con ratón y red |
| Compatibilidad | — | CSM para arrancar en modo heredado |

Al encender, el firmware hace el **POST** (autodiagnóstico; avisa de errores con pitidos o códigos), lee la configuración de la CMOS o la NVRAM, busca el dispositivo de arranque y carga el **cargador de arranque**, que a su vez carga el sistema operativo.

### Otros componentes internos

- **Fuente de alimentación**: convierte la corriente alterna en continua (12 V, 5 V y 3,3 V). Normas ATX 3.0 y 3.1, con el conector **12V-2x6** (antes 12VHPWR) de hasta 600 W para las gráficas. La eficiencia se certifica con **80 PLUS** (Bronze, Silver, Gold, Platinum y Titanium).
- **Refrigeración**: disipador y ventilador, o refrigeración líquida. El **TDP** es el calor que debe disipar, en vatios. Entre la CPU y el disipador va pasta térmica.
- **Tarjeta gráfica**: GPU **integrada** en la CPU (comparte la RAM) o **dedicada** (con su propia VRAM GDDR) en una ranura PCIe x16.
- **Tarjetas de expansión**: red, sonido, capturadoras o controladoras RAID.
- **Almacenamiento interno**: SSD M.2 NVMe, SSD SATA y HDD. Están en el tema II.2 (periféricos).

## Trampas y respuestas desactualizadas

- **Contador de programa**: guarda la **dirección** de la siguiente instrucción, no la instrucción. La instrucción está en el **registro de instrucción**.
- **Unidad de control frente a ALU**: la UC busca, decodifica y coordina; la ALU calcula. La ALU forma parte de la CPU (y por tanto del procesador), no de la memoria ni de la E/S.
- **CISC**: su seña de identidad es la **microprogramación**. «Conjunto reducido de instrucciones», «implementación directa en hardware» y «domina en smartphones» describen RISC o ARM.
- **Multinúcleo**: dos núcleos comparten la misma RAM y los mismos discos; no se reparten particiones ni bloques de memoria.
- **CMOS**: guarda la configuración; la BIOS o UEFI es el programa. La respuesta oficial de 2016 a «memoria que guarda la configuración básica» es **RAM-CMOS**.
- **Flash**: no es volátil, no admite escrituras ilimitadas y no tiene platos (eso es un HDD).
- **EEPROM** se borra eléctricamente; **EPROM**, con ultravioleta. «EPPROM» no existe.
- **FLOPS** mide la potencia de cálculo en coma flotante; no hay que confundirlo con FPS (fotogramas por segundo).
- **Prefijos**: kilo, mega, giga, tera, peta, exa, zetta, yotta (Zetta va antes que Yotta). Desde 2022 hay ronna y quetta, que todavía no han caído en el examen.
- **Nibble** = 4 bits, no 4 bytes.
- **Microprocesador**: hoy la **BIOS o UEFI** reside en una flash de la placa base, no en el microprocesador. La pregunta de 2007 la llama «programa incorporado».
- **Von Neumann frente a Harvard**: si el enunciado dice «memorias separadas para instrucciones y datos», es Harvard.
- **Flynn** clasifica **arquitecturas de computadoras paralelas**, no patrones de diseño ni controladores.
- **UTF-8** usa de 1 a 4 bytes (no 1 o 2) y es compatible con ASCII. ASCII es de **7 bits**.
- **Complemento a 2** tiene un solo cero y el rango es asimétrico: con 8 bits, de −128 a +127.

## Práctica de examen y ampliación

**Caso de ocho bits.** `A5` en hexadecimal da `10100101`. Sin signo vale 128 + 32 + 4 + 1 = 165. En complemento a dos, al ser uno el bit alto, resta 256 y obtienes −91. Con ocho bits el rango es de −128 a 127. La suma de 127 y 1 desborda con signo aunque quepa el patrón binario.

**CPU.** El PC contiene en el modelo básico la dirección de la próxima instrucción y el IR la instrucción en curso. La unidad de control la decodifica y la ALU opera. Distingue bus de datos, direcciones y control. Si hay 24 líneas de dirección y se direcciona por byte, hay 2²⁴ bytes, 16 MiB. Si cada posición contiene cuatro bytes, 64 MiB. En Flynn, una instrucción sobre muchos datos es SIMD y varios flujos independientes son MIMD. El rendimiento real de una CPU no se deduce únicamente de los GHz.

## Caso resuelto · Capacidad frente a velocidad

**Pregunta.** Una máquina tiene 24 bits de dirección, direcciona bytes y su bus de datos mide 32 bits. ¿Puede direccionar 16 o 64 MiB?

**Razonamiento.** Hay 2 elevado a 24 direcciones de un byte, es decir, 16 MiB. El bus de datos de 32 bits permite transferir cuatro bytes por transferencia completa. No multiplica el número de direcciones.

**Si cambia el enunciado.** Si cada dirección designa una palabra de 32 bits, la capacidad sí sube a 64 MiB. Para identificar registros, el de instrucción guarda la instrucción actual y el contador de programa señala la siguiente dirección en el modelo básico.
