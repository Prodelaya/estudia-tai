# Tema 6. Sociedad de la información, identidad, firma y DNIe

**I.6 · Primera vuelta de 4 horas.** Separa tres preguntas. ¿Quién se identifica? ¿Qué acto ha querido realizar? ¿Qué prueba queda de que el documento sigue íntegro? Dedica una hora a servicios digitales y agenda, dos a identidad y firma y una a DNIe y casos.

## Servicios digitales y contratación

Un servicio de la sociedad de la información se presta normalmente a cambio de una remuneración, a distancia, por vía electrónica y a petición individual. Puede financiarse con publicidad y ser gratis para el usuario si existe actividad económica. Piensa en una tienda en línea o un buscador comercial frente a una emisión de televisión lineal sin petición individual.

- **Ley 34/2002, art. 10.** El prestador debe facilitar acceso permanente, fácil, directo y gratuito a datos como nombre o denominación, domicilio, correo y contacto efectivo, NIF, inscripción registral aplicable, información sobre autorización o profesión regulada y precios claros con impuestos y envío cuando proceda. No exige una lista de todos sus intermediarios colaboradores.
- **Comunicaciones comerciales.** Identifica el carácter comercial y a quien lo promueve. En correo electrónico o medios equivalentes, regla de solicitud o autorización previa. Existe excepción si hay relación contractual previa, obtención lícita del contacto y oferta de productos o servicios propios similares a los contratados. Debe ser fácil y gratuito oponerse tanto al recoger los datos como en cada comunicación.
- **Almacenamiento en el dispositivo.** El art. 22.2 exige consentimiento tras información clara, salvo supuestos técnicos como transmisión de una comunicación o lo estrictamente necesario para un servicio solicitado. Una cookie publicitaria no se vuelve necesaria por financiar la página.
- **Contrato electrónico.** Cuenta el consentimiento y los demás requisitos de validez. El soporte electrónico puede satisfacer la forma escrita. Existen materias excluidas y formalidades especiales. Antes de contratar identifica pasos, archivo y accesibilidad del contrato, medios para corregir errores y lenguas. El art. 28 prevé confirmación por correo o equivalente en 24 horas o por medio equivalente al empleado nada más completar el proceso si es archivable, con excepciones legales.
- **Lugar, art. 29.** Con consumidor se presume celebrado en su residencia habitual. Entre empresarios o profesionales, si no pactan otra cosa, en el establecimiento del prestador. La ubicación del servidor es irrelevante.

La Ley 56/2007 contempla que los formatos estructurados de factura permitan emisión y visualización en las lenguas oficiales. Una factura estructurada permite procesar campos sin extraerlos de una imagen. Distingue autenticidad del origen, integridad del contenido y legibilidad. Una firma es una vía de acreditación, no el único mecanismo concebible. Facturae es un formato estructurado basado en XML. FACe es un punto de entrada de facturas.

## Identidad, autenticación y firma

**Identificar** es determinar a quién corresponden unos datos. **Autenticar** permite confirmar electrónicamente la identificación o el origen e integridad de datos en el sentido de eIDAS. **Firmar** vincula al firmante con los datos firmados y permite expresar voluntad. **Autorizar** determina qué puede hacer alguien. Un certificado acredita un vínculo con una clave, no que el titular tenga permiso para actuar en nombre de otra persona.

| Si la Administración pide… | Qué debes buscar |
|---|---|
| Consultar el estado de un expediente propio | Como regla basta acreditar identidad, sin perjuicio de los permisos de acceso |
| Presentar una solicitud, declaración responsable, comunicación, recurso, desistimiento o renuncia | Firma obligatoria en los cinco apartados del art. 11.2 de la Ley 39/2015. Declaración y comunicación comparten apartado |
| Probar el origen e integridad de un documento de una entidad | Sello electrónico de la persona jurídica |
| Situar los datos en un instante | Sello de tiempo. El cualificado disfruta de presunción de exactitud de fecha y hora e integridad de los datos vinculados |
| Probar envío y recepción | Servicio de entrega electrónica certificada, con presunciones específicas si es cualificado |
| Identificar el sitio con el que se conecta el navegador | Certificado de autenticación de sitio web, distinto del certificado para firmar como ciudadano |

**Tres niveles de seguridad de identificación** en el art. 8 eIDAS, bajo, sustancial y alto. **Tres grados de firma** en el uso habitual de examen, electrónica, avanzada y cualificada. No mezcles ambas escalas. El Reglamento 2024/1183 actualiza eIDAS e incorpora la cartera europea de identidad digital. Permite presentar datos identificativos y declaraciones electrónicas de atributos con control del usuario. Acreditar un atributo, por ejemplo una edad mínima, puede permitir evitar la comunicación de la fecha de nacimiento completa. Distingue la cartera de un único certificado o de un proveedor concreto.

## eIDAS y certificados

Una **persona física** firma. Una **persona jurídica** crea un sello. La firma electrónica no pierde efectos o admisibilidad probatoria solo por ser electrónica o por no ser cualificada. La cualificada posee el efecto jurídico equivalente al de la firma manuscrita. Un sello cualificado goza de presunción de integridad de los datos y corrección de su origen.

1. **Avanzada**, art. 26. Debe vincularse al firmante de manera única, identificarlo, crearse con datos que pueda utilizar bajo su control exclusivo con alto nivel de confianza y permitir detectar cambios posteriores en lo firmado.
2. **Cualificada.** Añade simultáneamente certificado cualificado de firma y dispositivo cualificado de creación. Un certificado cualificado por sí solo no acredita el dispositivo. El sello tiene la escala equivalente, con su propio certificado y dispositivo.
3. **Anexos.** I para certificado cualificado de firma, II para dispositivo cualificado de creación de firma, III para certificado cualificado de sello, IV para certificado cualificado de autenticación de sitio web. Al leer «creador del sello», busca el nombre y, en su caso, número de registro como figure en registros oficiales. En firma puede constar un seudónimo claramente identificado como tal.

**Ley 6/2020.** El máximo general del certificado cualificado es cinco años. La ley permite seudónimo, con verificación de identidad real y conservación de la acreditación por el prestador. Debe revelarla ante solicitud de órganos judiciales u otras autoridades públicas en ejercicio de funciones legalmente atribuidas, respetando la normativa de datos. No basta una petición particular. La antigua Ley 59/2003 está derogada. Conserva sus términos «reconocido» y «firma reconocida» solo para preguntas históricas.

**Cadena de confianza.** En una PKI la autoridad de registro comprueba identidad y la de certificación expide el certificado que enlaza identidad y clave pública. CERES es el proyecto de certificación de la FNMT. Para validar una firma comprueba los datos firmados, la firma con la clave pública, la cadena hasta una raíz de confianza, el periodo de validez, usos y estado de revocación en el momento pertinente. CRL es una lista de revocados y OCSP una consulta de estado. Caducidad afecta al periodo, revocación termina anticipadamente la vigencia y suspensión la interrumpe temporalmente cuando se admite. La caducidad posterior no prueba por sí sola que era inválida cuando se firmó.

| Formato | Situación reconocible |
|---|---|
| PAdES | Firma integrada en PDF. La P alude a PDF |
| XAdES | Firma avanzada basada en XML. Puede aparecer en factura estructurada |
| CAdES | Firma basada en CMS para contenido binario. Puede ir separada |
| ASiC | Contenedor que agrupa ficheros y firmas asociadas |

**Caso.** Dos PDF parecen idénticos al abrirlos. En uno se alteró un byte dentro del intervalo firmado. La comprobación de integridad detecta el cambio aunque el aspecto sea igual. Para que solo un destinatario pueda leerlo se requiere además confidencialidad, por ejemplo cifrado para el destinatario. No describas firmar genéricamente como «cifrar con la privada». Hay algoritmos de firma que no son cifrados.

## DNI electrónico

Aplica el **RD 255/2025** si se pregunta por la norma vigente. Distingue la validez del documento del plazo de los certificados incorporados y de los topes generales de la Ley 6/2020.

| Edad en la expedición o renovación | Validez ordinaria de la tarjeta |
|---|---|
| Menos de 5 | 2 años |
| De 5 a menos de 30 | 5 años |
| De 30 a menos de 70 | 10 años |
| 70 cumplidos o más | Más de diez años, con fecha de caducidad [según el art. 7.1.d](https://www.boe.es/buscar/act.php?id=BOE-A-2025-6601#a7) |

Los **certificados del DNI duran dos años** con el RD 255/2025. Una persona de 35 años puede renovar certificados varias veces mientras conserva tarjeta válida. Los plazos del soporte y de los certificados se computan por separado. El Ministerio del Interior, a través de la Dirección General de la Policía, es la referencia de expedición. Para la representación digital del DNI distingue la acreditación presencial mediante el sistema oficial y las funciones de identificación o firma telemática que especifique el enunciado.

| Zona del chip DNIe 3.0 | Acceso y contenido |
|---|---|
| Pública | Lectura libre. Certificado de la CA intermedia, claves Diffie-Hellman y certificado de componente |
| Privada | Lectura del ciudadano con PIN. Certificados de autenticación y firma |
| Seguridad | Lectura por el titular en el punto de actualización. Datos de filiación, imagen de fotografía y de firma manuscrita |

La imagen de la firma manuscrita no sirve para crear la firma criptográfica. La operación usa una clave privada protegida en el chip. En la pregunta sobre el DNIe 3.0 de 2019 se combinan RSA, SHA-256, Triple DES y AES. Reconoce las familias, respectivamente asimétrica, resumen y dos simétricas. No extrapoles versiones antiguas a recomendaciones actuales.

## Qué agenda nombra la pregunta

| Agenda | Cómo reconocerla |
|---|---|
| Agenda Digital para España de 2013 | Seis objetivos. Redes ultrarrápidas, economía digital, administración y servicios públicos digitales, confianza, I+D+i en TIC, inclusión y alfabetización digital |
| España Digital 2025 | Diez ejes. Lanzada en 2020 |
| España Digital 2026 | Actualización con doce ejes. Tres dimensiones y dos ejes transversales |

En **infraestructuras y tecnología** sitúa conectividad, 5G, ciberseguridad y economía del dato e IA. En **economía** reconoce sector público, empresa y emprendimiento, polo audiovisual y transformación sectorial sostenible. En **personas** están competencias y derechos digitales. Suma **PERTE** y **RETECH** como transversales. «eLearning y Universidad Digital» no es un eje con ese nombre. En la reserva de mayo aparece además la sensórica y metrología como línea de la estrategia cuántica. Evita mezclar una medida con el título de un eje.

**Ensayo.** Una empresa quiere acreditar origen de un lote de documentos, una persona quiere recurrir una sanción y un portal solo pide acreditar mayoría de edad. Asocia sello de entidad, firma del recurrente y prueba de atributo, respectivamente. Cambia la última por «fecha de existencia de un documento» y la respuesta pasa a sello de tiempo.

**Repaso histórico.** En el test de 2018, la pregunta 13 utilizaba la nomenclatura antigua AdES-XL para incorporar certificados y datos de revocación. En perfiles Baseline modernos distingue B, T con tiempo acreditado, LT con datos de validación y LTA para archivo. La 14 identificaba DNIeDroid como middleware NFC en Android de aquella época. En una cofirma los firmantes están al mismo nivel. Una contrafirma firma otra firma. En XML, enveloped indica firma dentro de los datos, enveloping indica datos dentro de la firma y detached los mantiene separados.

**Fuentes.** [Ley 34/2002](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758) · [Ley 56/2007](https://www.boe.es/buscar/act.php?id=BOE-A-2007-22440) · [eIDAS consolidado](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02014R0910-20241018) · [Ley 6/2020](https://www.boe.es/buscar/act.php?id=BOE-A-2020-14046) · [RD 255/2025](https://www.boe.es/buscar/act.php?id=BOE-A-2025-6601) · [Chip DNIe](https://www.dnielectronico.es/PortalDNIe/PRF1_Cons02.action?pag=REF_1078) · [España Digital 2026](https://avance.digital.gob.es/es-es/espana_digital/EspanaDigital_2026.pdf).

## Caso resuelto · Firma de una solicitud

**Pregunta.** Una persona accede a una sede, consulta su expediente y después presenta un recurso. ¿En qué momento se exige la firma según la regla general de la LPAC?

**Razonamiento.** Para la consulta basta la identificación en el supuesto planteado. Interponer un recurso exige firma. Una cosa es acreditar la identidad y otra expresar la voluntad y el consentimiento en una actuación concreta.

**Si cambia el enunciado.** Si cambia el enunciado a desistir de una acción o renunciar a un derecho, también se exige firma. Si pregunta por la duración, identifica primero si habla del soporte del DNI, sus certificados o el máximo legal general.
