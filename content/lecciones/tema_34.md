# Tema 34. Inteligencia artificial, inteligencia de negocio y OLAP

> **Tema nuevo en la convocatoria de 2026** (tema II.6 del BOE): «Fundamentos de inteligencia artificial, tecnologías asociadas y áreas de aplicación. Uso responsable y riesgos. Inteligencia de negocio y cuadros de mando. OLTP y OLAP». No hay preguntas históricas de TAI. Estimación: unas 3 preguntas de test y 1 del supuesto de los bloques II y III, unos 4,5 puntos sobre 100. Las preguntas de este tema son de práctica.

El supuesto de mayo de 2026 (EDUCA-DATA 2030) ya traía indicadores clave (KPI), procesos ETL y un modelo de predicción con TensorFlow. Es razonable esperar que el supuesto II+III use este tema en escenarios como un cuadro de mando, un almacén de datos o un asistente con IA. El Reglamento europeo de IA está en el tema I.7 (protección de datos), pero aquí se resume lo imprescindible para el «uso responsable».

## Cómo lo preguntarán (previsión)

- **Definiciones y clasificación**: tipos de aprendizaje (supervisado, no supervisado y por refuerzo), IA débil frente a general, IA simbólica frente a conexionista.
- **Tecnologías**: redes neuronales, aprendizaje profundo, transformers, LLM, IA generativa, RAG, embeddings y procesamiento del lenguaje natural.
- **Métricas y problemas de los modelos**: sobreajuste, precisión y exhaustividad (*recall*), matriz de confusión y alucinaciones.
- **Riesgos y regulación**: niveles de riesgo del Reglamento (UE) 2024/1689, prácticas prohibidas, transparencia y AESIA.
- **BI**: ETL, almacén de datos (*data warehouse*), *data mart*, modelo en estrella, hechos y dimensiones, y KPI frente a métrica.
- **OLAP**: operaciones (*roll-up*, *drill-down*, *slice*, *dice* y *pivot*), tipos MOLAP, ROLAP y HOLAP, y diferencias con OLTP.
- **Cuadros de mando**: cuadro de mando integral (Kaplan y Norton), *dashboard* operativo frente a estratégico y herramientas (Power BI, Tableau, Qlik…).

## Fundamentos de inteligencia artificial

La **inteligencia artificial (IA)** es la disciplina que construye sistemas capaces de realizar tareas que, hechas por personas, requerirían inteligencia: percibir, razonar, aprender, comunicarse o decidir. El Reglamento europeo define el **sistema de IA** como un sistema basado en máquinas que funciona con distintos niveles de autonomía, que puede adaptarse tras su despliegue y que, a partir de la información de entrada, infiere cómo generar resultados (predicciones, contenidos, recomendaciones o decisiones) que pueden influir en entornos físicos o virtuales.

**Hitos**:

- 1950: Turing propone su prueba.
- 1956: conferencia de **Dartmouth**, donde McCarthy acuña el término «inteligencia artificial».
- Décadas de 1970 y 1980: sistemas expertos. Hubo dos «inviernos de la IA».
- 1997: Deep Blue gana a Kasparov.
- 2012: AlexNet impulsa el aprendizaje profundo.
- 2016: AlphaGo.
- 2017: el artículo «Attention is all you need» presenta los **transformers**.
- 2022: ChatGPT populariza la IA generativa.

**Clasificaciones**:

- Por alcance: **IA estrecha o débil** (una tarea concreta; es toda la IA real actual), **IA general (AGI)** (capacidades humanas en cualquier tarea; hipotética) y **superinteligencia**.
- Por enfoque: **simbólica** (reglas y lógica explícitas, como los sistemas expertos con su base de conocimiento y su motor de inferencia) y **conexionista o subsimbólica** (aprende de datos, como las redes neuronales).

**Relación entre términos**: IA ⊃ **aprendizaje automático** (*machine learning*) ⊃ **aprendizaje profundo** (*deep learning*) ⊃ modelos generativos, como los LLM.

### Aprendizaje automático

El sistema **aprende patrones a partir de datos** en lugar de seguir reglas programadas.

| Tipo | Datos | Tareas | Ejemplos de algoritmos |
|---|---|---|---|
| **Supervisado** | **Etiquetados** (entrada y salida esperada) | **Clasificación** (categoría) y **regresión** (valor numérico) | Regresión lineal y logística, árboles de decisión, random forest, SVM, k-NN, redes neuronales |
| **No supervisado** | **Sin etiquetar** | **Agrupamiento** (clustering), reducción de dimensionalidad, reglas de asociación, detección de anomalías | k-means, DBSCAN, PCA, Apriori |
| **Por refuerzo** | Interacción con un entorno que da **recompensas** | Política de acciones | Q-learning; juegos, robótica, RLHF en los LLM |
| Semisupervisado y autosupervisado | Pocas etiquetas, o etiquetas generadas a partir de los propios datos | Preentrenamiento de modelos grandes | Predecir la palabra siguiente |

**Ciclo de un proyecto de aprendizaje automático**: definir el problema → obtener y preparar los datos → separarlos en **entrenamiento, validación y prueba** → entrenar → evaluar → desplegar → **monitorizar** la deriva (*drift*) y reentrenar. A la práctica de operarlo se le llama **MLOps**.

**Problemas clásicos**:

- **Sobreajuste (overfitting)**: el modelo memoriza el entrenamiento y generaliza mal; acierta mucho con los datos de entrenamiento y poco con los de prueba. Se combate con más datos, regularización, *dropout*, validación cruzada o un modelo más simple.
- **Subajuste (underfitting)**: el modelo es demasiado simple y falla incluso con los datos de entrenamiento.
- **Sesgo en los datos**: si los datos reflejan discriminaciones, el modelo las reproduce.
- **Fuga de datos (data leakage)**: información del conjunto de prueba se cuela en el entrenamiento y la evaluación sale optimista.

**Métricas de clasificación** (a partir de la **matriz de confusión**: VP, FP, VN y FN):

| Métrica | Fórmula | Responde a |
|---|---|---|
| Exactitud (*accuracy*) | (VP + VN) / total | ¿Cuántas acierta en total? Engaña con clases desequilibradas |
| **Precisión** | VP / (VP + FP) | De lo que marca como positivo, ¿cuánto lo es? |
| **Exhaustividad** (*recall*, sensibilidad) | VP / (VP + FN) | De los positivos reales, ¿cuántos encuentra? |
| F1 | Media armónica de precisión y exhaustividad | Equilibrio entre ambas |

En regresión se usan el **error cuadrático medio (MSE o RMSE)**, el MAE y el R².

### Redes neuronales y aprendizaje profundo

Una **neurona artificial** calcula una suma ponderada de sus entradas más un sesgo y aplica una **función de activación** (ReLU, sigmoide, tangente hiperbólica o *softmax* en la salida). Las neuronas se organizan en una **capa de entrada**, **capas ocultas** y una **capa de salida**. Se entrenan con **retropropagación** (*backpropagation*) y **descenso del gradiente**, ajustando los **pesos** para reducir una función de pérdida. El **aprendizaje profundo** usa muchas capas ocultas.

| Arquitectura | Para qué |
|---|---|
| Perceptrón multicapa (MLP) | Datos tabulares |
| **Convolucional (CNN)** | **Imágenes**, visión por computador |
| **Recurrente (RNN, LSTM, GRU)** | Secuencias (texto, series temporales); hoy superadas por los transformers |
| **Transformer** | Lenguaje y, cada vez más, imagen y audio; se basa en el mecanismo de **atención** |
| GAN (generativa antagónica) | Generar imágenes: un generador frente a un discriminador |
| Modelos de difusión | Generar imágenes y vídeo eliminando ruido paso a paso |

Las redes se entrenan sobre **GPU** o TPU. Bibliotecas: **TensorFlow** (Google; su API de alto nivel es Keras), **PyTorch** (Meta), scikit-learn (aprendizaje automático clásico), y para datos pandas y NumPy. **Python** es el lenguaje dominante; también se usan R y Julia, y ONNX como formato de intercambio de modelos.

### IA generativa y modelos de lenguaje

- **IA generativa**: crea contenido nuevo (texto, imagen, audio, código) a partir de lo aprendido.
- **LLM** (*large language model*): un transformer **preentrenado** con enormes cantidades de texto para predecir el **siguiente token**. Después se ajusta con instrucciones y **RLHF** (refuerzo con retroalimentación humana).
- **Modelo fundacional (*foundation model*) o de uso general (GPAI)**: un modelo grande que sirve de base para muchas tareas.
- **Token**: la unidad de texto que procesa el modelo (un fragmento de palabra). La **ventana de contexto** es el número máximo de tokens que el modelo atiende a la vez.
- **Prompt**: la instrucción de entrada. La **ingeniería de prompts** consiste en redactarla para obtener mejores respuestas (con ejemplos, *few-shot*, o sin ellos, *zero-shot*).
- **Embeddings**: vectores numéricos que representan el significado. Textos parecidos quedan cerca, medidos por similitud del coseno. Se guardan en **bases de datos vectoriales**.
- **RAG** (*retrieval-augmented generation*): antes de responder, se **recuperan documentos relevantes** (de una base vectorial o un buscador) y se añaden al prompt. Reduce las alucinaciones y permite usar información propia y actualizada **sin reentrenar** el modelo.
- **Ajuste fino (*fine-tuning*)**: reentrenar parcialmente el modelo con datos propios; LoRA es una técnica eficiente para hacerlo.
- **Alucinación**: una respuesta plausible pero falsa o inventada.
- **Temperatura**: el parámetro que controla la aleatoriedad de la generación. Si es baja, la respuesta es más determinista.
- **Agentes**: modelos que planifican y usan **herramientas** (API, buscadores, código) para cumplir objetivos. MCP (*Model Context Protocol*) es un estándar abierto para conectarlos a herramientas y datos.
- **Modelos multimodales**: entienden o generan varias modalidades, como texto, imagen y audio.

**Otras tecnologías asociadas**:

- **PLN o NLP** (procesamiento del lenguaje natural): traducción automática, resumen, clasificación de textos, análisis de sentimiento, reconocimiento de entidades y *chatbots*.
- **Visión por computador**: clasificación de imágenes, detección de objetos y OCR inteligente.
- **Reconocimiento y síntesis de voz** (ASR y TTS).
- **Sistemas de recomendación**.
- **Minería de datos**: descubrir patrones en grandes volúmenes de datos.
- **Big data**: las 5 V (volumen, velocidad, variedad, veracidad y valor). Herramientas: Hadoop (HDFS y MapReduce), Spark y Kafka.
- **RPA** (automatización robótica de procesos): robots de software que repiten tareas con reglas. No es IA por sí misma, aunque puede combinarse con ella.

### Áreas de aplicación

- **Administración pública**: asistentes conversacionales de atención a la ciudadanía, clasificación y extracción de datos de documentos, traducción (el traductor de las lenguas cooficiales), **detección de fraude** (Agencia Tributaria, Seguridad Social), análisis predictivo, transcripción de actas y apoyo a la tramitación.
- **Sanidad**: diagnóstico por imagen y predicción de riesgos.
- **Finanzas**: puntuación de crédito y detección de fraude.
- **Industria**: mantenimiento predictivo y control de calidad.
- **Transporte**: conducción asistida y optimización de rutas.
- **Educación**: tutores adaptativos y predicción del **abandono** (el caso del supuesto de 2026).
- **Desarrollo de software**: asistentes de código (Copilot y similares), generación de pruebas y documentación.

## Uso responsable y riesgos

### Riesgos

- **Sesgos y discriminación**: datos o diseños que perjudican a colectivos.
- **Falta de transparencia y explicabilidad**: modelos de «caja negra». La **XAI** (IA explicable) usa técnicas como SHAP o LIME.
- **Alucinaciones y errores** presentados con seguridad.
- **Privacidad**: datos personales en el entrenamiento o en los prompts, y memorización de datos. El RGPD sigue aplicándose; su **artículo 22** reconoce el derecho a no ser objeto de decisiones **exclusivamente automatizadas** con efectos jurídicos.
- **Seguridad**: *prompt injection* (instrucciones maliciosas escondidas en la entrada), envenenamiento de datos (*data poisoning*), ejemplos adversarios, robo del modelo y fuga de información sensible. Hay guías específicas del **OWASP Top 10 para aplicaciones LLM**.
- **Desinformación**: *deepfakes* y contenido sintético.
- **Propiedad intelectual** de los datos de entrenamiento y de los resultados.
- **Dependencia y pérdida de supervisión humana**; impacto en el empleo y **consumo energético**.

### Principios del uso responsable

Según las directrices éticas de la UE (2019) para una IA fiable y los principios de la OCDE: **supervisión humana**, solidez técnica y seguridad, privacidad y gobernanza de los datos, **transparencia**, diversidad y no discriminación (equidad), bienestar social y ambiental, y **rendición de cuentas**.

**Buenas prácticas en una organización**:

- No introducir datos personales ni confidenciales en servicios externos sin base jurídica ni contrato.
- Revisar siempre el resultado (persona en el bucle, *human in the loop*).
- Documentar los modelos y los datos.
- Evaluar los sesgos.
- Registrar el uso.
- Informar de que se está interactuando con una IA.

### Reglamento (UE) 2024/1689 de inteligencia artificial

El [art. 113 del Reglamento de IA consolidado](https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/spa) distingue entrada en vigor (1 de agosto de 2024) y aplicación general (2 de agosto de 2026). Los capítulos I y II se aplican en general desde el 2 de febrero de 2025, con excepciones nuevas del art. 5 desde el 2 de diciembre de 2026. El régimen de modelos de uso general se aplica desde el 2 de agosto de 2025, con disposiciones transitorias. Para las secciones 1 a 3 del capítulo III, salvo el art. 6.5, distingue el **2 de diciembre de 2027** para alto riesgo del art. 6.2 y anexo III y el **2 de agosto de 2028** para art. 6.1 y anexo I. No uses la antigua referencia a agosto de 2027 para productos.

Sigue un **enfoque basado en el riesgo**:

| Nivel | Qué incluye | Régimen |
|---|---|---|
| **Inaceptable** | Puntuación ciudadana en las condiciones del art. 5.1.c, manipulación subliminal perjudicial, explotación de vulnerabilidades, reconocimiento de emociones en el trabajo y en la educación, extracción indiscriminada de imágenes faciales y, con excepciones, identificación biométrica remota en tiempo real en espacios públicos por las fuerzas de seguridad | **Prohibidos** |
| **Alto** | Anexo III: empleo, educación, acceso a servicios públicos y prestaciones, crédito, justicia, migración, infraestructuras críticas, biometría. También los componentes de seguridad de productos regulados | Gestión de riesgos, calidad de los datos, documentación, registro de eventos, transparencia, **supervisión humana**, exactitud y ciberseguridad, marcado CE y registro en la base de datos de la UE |
| **Limitado** (transparencia) | *Chatbots*, contenido generado o manipulado (*deepfakes*) | **Informar** de que se interactúa con una IA y etiquetar el contenido sintético |
| **Mínimo** | Filtros de spam, videojuegos | Sin obligaciones específicas (códigos voluntarios) |

Además, los **modelos de IA de uso general** tienen obligaciones propias (documentación, política de derechos de autor y resumen de los datos de entrenamiento), y otras adicionales si presentan **riesgo sistémico**.

**Sanciones**: hasta **35 millones de euros o el 7 %** del volumen de negocio mundial por las prácticas prohibidas.

**En España**, la **AESIA** (Agencia Española de Supervisión de la Inteligencia Artificial, con sede en **A Coruña**, cuyo estatuto aprobó el Real Decreto 729/2023) ejerce funciones de supervisión según su ámbito. Comprueba qué autoridad sectorial interviene en cada caso. El entorno de pruebas del [Real Decreto 817/2023](https://www.boe.es/buscar/doc.php?id=BOE-A-2023-22767) fue un piloto temporal. Su disposición final segunda fijó como máximo 36 meses desde noviembre de 2023, o hasta la aplicabilidad del reglamento europeo. En diciembre de 2026 es un antecedente histórico.

## Inteligencia de negocio

La **inteligencia de negocio (BI, *business intelligence*)** es el conjunto de procesos, tecnologías y herramientas que transforman los datos de una organización en **información útil para tomar decisiones**. Se mira el pasado y el presente (analítica **descriptiva** y **diagnóstica**) y, con técnicas avanzadas, se predice (**predictiva**) y se recomienda (**prescriptiva**).

### Arquitectura

**Fuentes** (bases de datos OLTP, ficheros, API) → **ETL** → **almacén de datos** (y *data marts*) → **OLAP o modelo semántico** → **informes, cuadros de mando y análisis**.

- **ETL** (*extract, transform, load*): **extrae** datos de las fuentes, los **transforma** (limpia, unifica formatos, elimina duplicados, calcula, aplica reglas de calidad) y los **carga** en el almacén. En **ELT** se carga primero y se transforma dentro del destino, lo habitual en la nube. Herramientas: SSIS, Informatica, Talend, Pentaho Data Integration, Azure Data Factory, Apache NiFi y dbt (para la T).
- **Almacén de datos (*data warehouse*)**: según **Inmon**, colección de datos **orientada a temas, integrada, variable en el tiempo (histórica) y no volátil** (no se actualiza registro a registro, sino por cargas) para apoyar decisiones.
- **Data mart**: un subconjunto del almacén dedicado a un área, como personal o presupuesto.
  - Enfoque **Inmon** (de arriba abajo): primero un almacén corporativo normalizado y de él salen los *data marts*.
  - Enfoque **Kimball** (de abajo arriba): *data marts* dimensionales unidos por dimensiones conformadas (*bus architecture*).
- **Área de preparación (*staging*)**: zona intermedia donde caen los datos extraídos antes de transformarlos.
- **Data lake**: un repositorio de datos **en bruto**, de cualquier formato, con el esquema aplicado al leer (*schema-on-read*). Un **lakehouse** combina el *lake* con capacidades de almacén (Delta Lake, Apache Iceberg). Si no se gobierna, degenera en un *data swamp*.
- **Metadatos y gobierno del dato**: catálogo, linaje, calidad y responsables (*data owners* y *data stewards*).

### Modelo dimensional

- **Tabla de hechos**: las **medidas numéricas** de un proceso (importe, número de expedientes, días de tramitación) y las claves de las dimensiones. Su **granularidad** es el nivel de detalle de cada fila. Las medidas pueden ser aditivas, semiaditivas (un saldo) o no aditivas (un porcentaje).
- **Tablas de dimensiones**: el **contexto descriptivo** (quién, qué, dónde, cuándo): tiempo, organismo, territorio, producto. Tienen **jerarquías** (día → mes → trimestre → año; municipio → provincia → comunidad) y suelen usar **claves sustitutas** (*surrogate keys*).
- **Esquema en estrella**: una tabla de hechos central con dimensiones **desnormalizadas** alrededor. Es más simple y rápido de consultar.
- **Esquema en copo de nieve**: las dimensiones están **normalizadas** en varias tablas. Ahorra espacio, pero exige más uniones.
- **Constelación**: varias tablas de hechos que comparten dimensiones.
- **Dimensiones lentamente cambiantes (SCD)**: el tipo 1 **sobrescribe** el valor (sin historia); el tipo 2 **añade una fila nueva** con fechas de vigencia (conserva la historia); el tipo 3 añade una columna con el valor anterior.

### KPI y cuadros de mando

- **Métrica**: cualquier medida, como el número de solicitudes.
- **KPI** (indicador clave de rendimiento): una métrica **ligada a un objetivo**, con **meta**, umbrales y responsable. Por ejemplo, el «% de expedientes resueltos en plazo» con una meta del 90 %. Debe ser **SMART**: específico, medible, alcanzable, relevante y acotado en el tiempo.
- **Cuadro de mando (*dashboard*)**: una presentación visual y resumida de los KPI, con semáforos, tendencias y alertas, que permite profundizar (*drill-down*).
  - **Operativo**: tiempo casi real, para el día a día.
  - **Táctico o analítico**: seguimiento de departamentos.
  - **Estratégico**: para la dirección, con pocos indicadores de alto nivel.
- **Cuadro de mando integral (*balanced scorecard*)**, de **Kaplan y Norton** (1992): traduce la estrategia en objetivos e indicadores según **cuatro perspectivas**: **financiera, clientes, procesos internos, y aprendizaje y crecimiento**. Se relacionan mediante un **mapa estratégico** de causa y efecto. En el sector público la perspectiva de clientes suele ser la de **ciudadanía**.
- **Herramientas**: **Power BI** (Microsoft), **Tableau** (Salesforce), **Qlik Sense**, Looker (Google), Oracle Analytics, SAP BusinessObjects, MicroStrategy y las abiertas **Apache Superset**, Metabase y Pentaho. Ofrecen informes, paneles interactivos, autoservicio (*self-service BI*) y conexión a modelos semánticos.
- **Buenas prácticas de visualización**: pocos indicadores, el gráfico adecuado (línea para tendencias, barras para comparar; evitar las tartas de muchos sectores), contexto (meta y periodo anterior) y accesibilidad (no depender solo del color).

## OLTP y OLAP

| | **OLTP** (*online transaction processing*) | **OLAP** (*online analytical processing*) |
|---|---|---|
| Para qué | Operaciones del día a día: altas, bajas, modificaciones | Análisis y decisiones |
| Usuarios | Muchos usuarios operativos | Pocos analistas y directivos |
| Operaciones | Muchas transacciones cortas de lectura y escritura (INSERT, UPDATE) | Consultas complejas de **solo lectura** que agregan millones de filas |
| Datos | Actuales y detallados | **Históricos**, agregados e integrados de varias fuentes |
| Diseño | **Normalizado** (3FN), para evitar redundancia y anomalías | **Desnormalizado**, dimensional (estrella o copo de nieve) |
| Prioridad | **ACID**, concurrencia y tiempo de respuesta de milisegundos | Rendimiento de consulta; se carga por lotes |
| Almacenamiento típico | Por filas | Por **columnas** (columnar), comprimido |
| Ejemplos | Registro electrónico, nómina, gestor de expedientes | Almacén de datos, cubos, Power BI |

### Cubos y operaciones OLAP

Un **cubo OLAP** organiza las **medidas** según varias **dimensiones**: por ejemplo, expedientes por tiempo, organismo y tipo. Cada celda es una medida agregada.

| Operación | Qué hace | Ejemplo |
|---|---|---|
| **Roll-up** (consolidar) | **Sube** en la jerarquía y agrega más | De meses a años |
| **Drill-down** (desglosar) | **Baja** al detalle | De provincia a municipio |
| **Slice** (rebanar) | Fija **un valor de una dimensión** y obtiene un subcubo de una dimensión menos | Solo el año 2026 |
| **Dice** (dado) | Selecciona **rangos de varias dimensiones** | 2025–2026 × Madrid y Galicia × tipo A |
| **Pivot** (rotar) | **Cambia la orientación** de los ejes | Pasar los organismos de las filas a las columnas |
| Drill-across | Combina hechos de varios cubos con dimensiones comunes | |
| Drill-through | Pasa del cubo a las filas de detalle de origen | |

**Tipos de OLAP**:

- **MOLAP** (multidimensional): los datos y los agregados se precalculan en estructuras multidimensionales propias. Consulta muy rápida, pero menos escalable y con cargas largas.
- **ROLAP** (relacional): trabaja sobre **tablas relacionales** (estrella) y traduce cada consulta a **SQL**. Escala mejor y da acceso al detalle, pero es más lento.
- **HOLAP** (híbrido): guarda los agregados en MOLAP y el detalle en ROLAP.
- Otros: DOLAP (de escritorio) y el OLAP **en memoria** con almacenamiento columnar (motor VertiPaq de Power BI, SAP HANA).

**SQL analítico**: `GROUP BY ROLLUP` (subtotales jerárquicos), `GROUP BY CUBE` (todas las combinaciones de subtotales), `GROUPING SETS` y funciones de ventana (`OVER`, `PARTITION BY`, `RANK`). En los cubos multidimensionales se usa **MDX**; en Power BI, **DAX**.

## Trampas

- **Aprendizaje supervisado** significa datos **etiquetados**. El clustering, como k-means, es **no supervisado**, aunque k-NN, que es supervisado, se le parezca en el nombre.
- **Sobreajuste**: muy bien con los datos de entrenamiento y mal con los nuevos. No es «poco entrenamiento» (eso es el subajuste).
- **Precisión ≠ exactitud**: la precisión es VP / (VP + FP); la exactitud es el acierto global.
- **RAG no reentrena el modelo**: le aporta documentos en el contexto. El *fine-tuning* sí modifica pesos.
- **Riesgo limitado** implica obligaciones de **transparencia**, no prohibición. La puntuación social en las condiciones del art. 5, con trato perjudicial en contextos no relacionados o injustificado o desproporcionado, está prohibida.
- **AESIA** está en **A Coruña** y es española; la Oficina de IA es de la Comisión Europea.
- **Almacén de datos**: es **no volátil** (no se modifica registro a registro) y **variable en el tiempo**. «Volátil» es una trampa.
- **Estrella**: las dimensiones están **desnormalizadas**; en el **copo de nieve**, normalizadas.
- **Hechos** = medidas numéricas; **dimensiones** = contexto descriptivo.
- **Slice** fija una dimensión; **dice** filtra varias. **Roll-up** agrega hacia arriba; **drill-down** baja al detalle.
- **ROLAP** = relacional con SQL; **MOLAP** = multidimensional precalculado.
- **OLTP** está **normalizado** y es transaccional (ACID); **OLAP**, desnormalizado y analítico.
- **KPI**: una métrica con **objetivo** y meta. No toda métrica es un KPI.
- **Cuadro de mando integral**: las cuatro perspectivas son **financiera, clientes, procesos internos, y aprendizaje y crecimiento**.

## Práctica de examen y ampliación

**Caso mixto.** Una aplicación registra cada solicitud en OLTP. Para el análisis diario, ETL extrae, depura y carga una tabla de hechos con una fila por solicitud y claves de fecha, oficina y trámite. Si cada solicitud tiene varias actuaciones, unirlas antes de contar multiplica filas. Define primero la granularidad y usa el identificador de solicitud para contar distintas. Pasar de mes a trimestre es roll-up. Bajar de trimestre a mes es drill-down. Fijar una oficina es slice. Un porcentaje global se obtiene con sumas de numeradores y denominadores, no promediando sin ponderar porcentajes de oficinas de tamaños diferentes.

**Predicción.** De 100 expedientes, 10 se retrasan. El modelo marca 15, de los que 6 se retrasan. Hay 6 verdaderos positivos, 9 falsos positivos, 4 falsos negativos y 81 verdaderos negativos. Precisión positiva 6/15 = 40 %, sensibilidad 6/10 = 60 %, F1 = 12/25 = 48 % y exactitud 87 %. Predecir siempre «en plazo» alcanzaría 90 % de exactitud pero no detectaría ningún retraso. Si importa no omitir casos, vigila sensibilidad y revisa el coste de falsas alarmas.

No incluyas como predictor la fecha real de resolución si se predice al registrar. Es fuga de información. Valida en un periodo posterior y compara errores entre colectivos. Limita los datos y registra la revisión humana. Una respuesta generativa plausible puede inventar referencias incluso si utiliza recuperación documental. Exige verificar cada fundamento. Para el alto riesgo jurídico atiende a finalidad, condiciones del art. 6 y excepciones. No basta el nombre del sector.

## Caso resuelto · Sesgo por clase mayoritaria

**Pregunta.** Hay 1.000 solicitudes y 20 fraudes. El modelo señala 30 posibles fraudes, de los que 15 lo son. Calcula precisión, sensibilidad y exactitud.

**Razonamiento.** Hay 15 verdaderos positivos, 15 falsos positivos, 5 falsos negativos y 965 verdaderos negativos. Precisión 15/30 = 50 %. Sensibilidad 15/20 = 75 %. Exactitud 980/1.000 = 98 %.

**Si cambia el enunciado.** Un modelo que nunca señalase fraude también alcanzaría el 98 % de exactitud pero tendría sensibilidad cero. Si preocupa omitir casos, vigila sensibilidad y revisa el coste de las falsas alarmas.
