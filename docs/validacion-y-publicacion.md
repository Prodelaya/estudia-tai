# Validación, promoción y comprobación posterior

El check requerido para las PR y para el push del SHA de main es **validar** en Verificar TAI. Compila en un runner externo con Node 22.24.0 y npm 10.9.9. Prueba en Chrome sobre SQLite desechable y crea release.json con los SHA-256 de la portada, JS y CSS. Únicamente el push a main guarda el candidato tai-<sha> de la ejecución. El flujo no contacta con producción.

## Política de la rama

Configurar un ruleset activo para refs/heads/main, sin excepciones. Exigir pull request, una aprobación independiente, descartar aprobaciones obsoletas, revisión de propietarios de código, validar con origen GitHub Actions y rama actualizada. Bloquear borrado y actualizaciones forzadas. Mantener al menos un segundo propietario de código de confianza con escritura antes de exigir su revisión si el propietario actual presenta la PR. CODEOWNERS por sí solo no activa reglas.

## Operador independiente

El servicio de promoción debe comprobar en un entorno de confianza el repositorio, la política anterior, el SHA vigente, el evento push, el workflow y su job exacto, el ID y digest del artefacto. Revisar la procedencia fuera del flujo modificable. El artefacto es un candidato, nunca una orden. Preparar dependencias nativas de producción en un entorno aislado compatible con destino y lockfile. No ejecutar código de PR en el host.

Aislar la identidad de servicio. Validar las migraciones y ensayar copia y restauración en otra base antes del corte. Tras activar, un operador ejecuta desde la raíz de la versión una **copia revisada independiente** del comprobador y su módulo de identificación.

```sh
node "$VERIFICADOR_CONFIABLE/release.mjs" verificar "$SHA_ESPERADO" "$DIGEST_MANIFIESTO" "$SHA_PROCESO"
```

El tercer argumento es el SHA-256 de los bytes de release.json obtenido del artefacto verificado, distinto del digest del archivo comprimido. El último es la revisión constatada por el observador del proceso activo, nunca inferida del checkout. Rechazar observaciones caducadas. La utilidad espera localhost en 3002, después comprueba el dominio, HTML, JS, CSS y tres rutas privadas. Registrar el resultado aparte y revertir solo el código si es compatible. Nunca restaurar una base activa automáticamente. Esta PR no activa la promoción.
