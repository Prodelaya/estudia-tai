# Estudia TAI

Preparación del Cuerpo de Técnicos Auxiliares de Informática de la AGE, ingreso libre. Los 34 temas de la [convocatoria de 2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839) están disponibles. Los temas internos 3, 5, 7, 9, 25, 27, 31, 32 y 33 son síntesis de primera vuelta. El itinerario de desarrollo cubre los bloques II y III del supuesto. La parte de test abarca el programa completo.

## Uso

- **Catálogo.** Busca por número de tema, título o apartado. Desde cada tema puedes leer la lección, consultar su banco o configurar un test. La consulta admite búsqueda por texto e identificador, explicaciones a demanda y filtros compartidos con el test. Consultar soluciones no genera intentos.
- **Sesión flexible.** En «Qué practicar hoy» puedes dejar la duración libre o indicar los minutos disponibles. Ajusta la estimación de un apartado o el reparto hipotético II/III para explorar su impacto. Las recomendaciones dependen de la exposición, los errores, la retención y el riesgo en ambas partes.
- **Profesor de voz.** El [procedimiento para el tutor](docs/tutor.md) explica cómo usar las lecciones, el índice por apartado y el banco de preguntas en el proyecto privado. El punto de lectura lo conserva el proyecto. La web utiliza los resultados de sus propios ejercicios y no necesita archivos de progreso ni una vinculación con el tutor.
- **Tests por tema y apartado.** Se puede entrenar con históricas, elegir solo literales cotejadas con plantilla definitiva, practicar preguntas nuevas y variantes o mezclarlas. La corrección puede hacerse al final o pregunta a pregunta. Se distinguen dudas, blancos y ayuda. Los tests con corrección final admiten reanudación en la misma pestaña y descarga de errores. Las retiradas permanecen en el archivo.
- **Exámenes.** Hay nueve cuestionarios de archivo, cuatro prácticas mixtas y dos controles reservados. Los controles se hacen con test y supuesto combinados, límite de 120 minutos y corrección al final. Las reservas sustituyen a las anuladas en orden cuando corresponde. El descuento habitual es un tercio por error. La interpretación histórica se adapta a la convocatoria y al cupo cuando se conocen los criterios.
- **Seguimiento.** Repaso, tarjetas con repetición espaciada y dudas siguen disponibles. Una pregunta de examen enlazada y su copia de práctica comparten progreso. Los reintentos de envío llevan identificadores estables. El estado de la cola se muestra en la cabecera.
- **Límites.** El [plan de mejora](docs/plan-estudio.md) y el [protocolo de medición](docs/medicion.md) explican qué se ha cotejado, qué es una hipótesis y por qué está desactivada la estimación de aprobado.

## Arquitectura

```
Navegador ──HTTPS──> Caddy ──┬─ /            → SPA React (estática)
                             ├─ /api/*       → API Fastify ── SQLite (progreso)
                             └─ /data/*      → content/ (solo con sesión: forward_auth a /api/auth/check)
```

```
apps/api      Fastify 5 + better-sqlite3: cuentas personales, progreso, intentos, tarjetas, dudas
apps/web      Vite + React 19 + TypeScript
content       datos de estudio (JSON + Markdown): temas, lecciones, exámenes, contenido por tema, imágenes
deploy        Dockerfiles y Caddyfile
scripts       validación, sincronización, generación de índices y pruebas de navegador
```

El contenido es estático y versionado en el repo; el progreso de las cuentas reside en `/data/estudia-tai.db` dentro del volumen `api-data`.

## Desarrollo

```bash
npm ci
npm run dev            # API en :3000 y web en :5173 (contraseña de desarrollo: tai)
npm run check          # tipos + validación del contenido
npm test
npm run build
node scripts/sincronizar-historicas.mjs   # copia enunciado, opciones y clave de cada examen a sus históricas enlazadas
npm run indices        # después de editar lecciones, preguntas o temario
```

Cada pregunta histórica con `ref` tiene una sola fuente: la pregunta del examen. Si corriges un enunciado, una opción o una clave, hazlo en `content/examenes/*.json` y ejecuta el script de sincronización; `npm run check` falla si una copia diverge o si quedan restos del PDF (pies de página o instrucciones del cuadernillo).

## Gestión de cuentas

Cada persona conserva sus propios intentos, preguntas, tarjetas, dudas y exportaciones. Solo se comparte material de estudio. La cuenta administradora gestiona las altas desde Usuarios. Los datos identificativos, credenciales y enlaces privados deben mantenerse fuera del repositorio y de los registros de diagnóstico.

La configuración inicial de la contraseña se importa una vez. Cambiar una variable de entorno y reiniciar el proceso no sustituye una contraseña ya almacenada. Antes de cualquier migración conserva una copia recuperable y coherente de SQLite, incluidos los cambios pendientes del registro WAL. Verifica la restauración en un entorno separado.

## Despliegue con PM2 y Cloudflare Tunnel (sin Docker ni puertos abiertos)

Es el montaje recomendado si el servidor ya usa PM2 y un túnel de Cloudflare. Un solo proceso Node sirve la API, la web y el contenido (este solo con sesión) en `127.0.0.1:3002`, y el túnel lo publica con HTTPS.

```bash
git clone https://github.com/Prodelaya/estudia-tai && cd estudia-tai
npm ci && npm run build
cp .env.example .env    # rellena APP_PASSWORD_HASH (npm run hash-password -- 'tu-contraseña') y SESSION_SECRET (openssl rand -hex 32); DOMAIN no se usa aquí
pm2 start deploy/ecosystem.config.cjs && pm2 save
```

En el túnel, añade una regla de entrada antes de la regla final `http_status:404` de `~/.cloudflared/config.yml`:

```yaml
  - hostname: tai.example.org
    service: http://localhost:3002
```

Después ejecuta `cloudflared tunnel route dns <tu-túnel> tai.example.org` y reinicia el túnel.

Si el servidor usa systemd en vez de PM2, usa `deploy/estudia-tai.service` (instrucciones dentro del fichero) en lugar del paso de `pm2`.

Para actualizar: `git pull && npm ci && npm run build && pm2 restart estudia-tai` (o `sudo systemctl restart estudia-tai`). Si solo ha cambiado `content/`, basta con `git pull`.

## Despliegue con Docker Compose y Caddy (servidor con los puertos 80 y 443 libres)

Requisitos: Docker con el plugin compose, y un registro DNS A/AAAA de tu dominio apuntando al servidor con los puertos 80 y 443 abiertos (Caddy saca el certificado de Let's Encrypt solo).

```bash
git clone https://github.com/Prodelaya/estudia-tai && cd estudia-tai
cp .env.example .env
npm install && npm run hash-password -- 'tu-contraseña'   # o con Docker: ver abajo
# pega el hash en APP_PASSWORD_HASH, pon tu dominio en DOMAIN y un secreto en SESSION_SECRET (openssl rand -hex 32)
docker compose up -d --build
```

Sin Node en el servidor, el hash se puede sacar con Docker:

```bash
docker run --rm -v "$PWD/apps/api:/a" -w /a node:22-slim sh -c "npm i -s tsx && npx tsx src/hash-password.ts 'tu-contraseña'"
```

Actualizar: `git pull && docker compose up -d --build`. El contenido se monta desde `./content`, así que los cambios de contenido solo necesitan `git pull`.

Copia de seguridad del progreso: botón de exportar (`/api/export`) o una copia coherente mediante la API de respaldo de SQLite.

### Si ya tienes otro proxy inverso (Nginx, Traefik…)

Quita el servicio `web` o cambia sus puertos, y replica las tres reglas del `deploy/Caddyfile`: `/api/*` a la API, `/data/*` desde `content/` con autenticación delegada en `GET /api/auth/check` (204 = sesión válida, 401 = no) y el resto a `apps/web/dist` con fallback a `index.html`.

## Fiabilidad de las claves

Las claves definitivas y provisionales, las resoluciones razonadas, las dudosas y las prácticas se muestran por separado. [Fuentes](content/fuentes.json) conserva las direcciones, huellas documentales y correspondencia por pregunta. Antes de cambiar la clave o vigencia de una pregunta hay que revisar todas las copias y su efecto sobre la práctica. La actualización de índices no valida automáticamente la veracidad jurídica del contenido.

El flujo de GitHub Actions ejecuta las comprobaciones del repositorio y levanta una base de pruebas efímera para recorrer la aplicación compilada en Chrome. Para comprobar un despliegue nuevo, actualizar también el marcador tai-version de apps/web/index.html. Tras un cambio de main se comprueba la portada pública sin iniciar sesión.
## Si el dominio muestra una compilación anterior

Desde la raíz de la copia en el servidor, con Node 22, ejecuta `npm run publicacion -- --local`. La comprobación compara la referencia local de main, la compilación de la web, la portada del proceso de referencia y el dominio. No modifica el repositorio, el servicio ni SQLite. La referencia de origin/main puede ser antigua si el proceso de actualización ha dejado de obtener cambios. En Docker el puerto local de PM2 puede estar ausente.

El flujo **Verificar TAI** también admite ejecución manual sobre main desde GitHub Actions. En propuestas abiertas se informa de las diferencias con la portada publicada. Tras la integración la comprobación exige que el marcador y ambos recursos de la compilación coincidan. Las pruebas autenticadas se ejecutan solamente con una base temporal.
