// El operador usa una copia revisada, fuera del árbol que va a instalar.
// La comparación HTTP es posterior al corte. No autoriza ni ejecuta un despliegue.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { identificar } from './comprobar-publicacion.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const commit = /^[0-9a-f]{40}$/;
const bases = ['http://127.0.0.1:3002', 'https://tai.prodelaya.dev'];

export function manifiesto(sha, leer) {
  if (!commit.test(sha)) throw Error('SHA de Git inválido');
  const portada = leer('/index.html');
  const {version,js,css} = identificar(portada.toString());
  if (!version || !js || !css) throw Error('Portada incompleta');
  return {sha,version,archivos:{'/':hash(portada),[js]:hash(leer(js)),[css]:hash(leer(css))}};
}

export async function verificar(bytes, digest, sha, ejecutado, get=fetch) {
  if (!commit.test(sha) || sha !== ejecutado || hash(bytes) !== digest)
    throw Error('Proceso, SHA o digest del manifiesto sin verificar');
  const m = JSON.parse(bytes.toString());
  if (m.sha !== sha) throw Error('El manifiesto pertenece a otro commit');
  for (const base of bases) {
    const pedir = path => get(base + path, {redirect:'error',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(9000)});
    const r = await pedir('/');
    const html = Buffer.from(await r.arrayBuffer());
    const {version,js,css} = identificar(html.toString());
    if (r.status !== 200 || !r.headers.get('content-type')?.includes('text/html') ||
        !version || !js || !css || version !== m.version || hash(html) !== m.archivos['/'])
      throw Error(base + ' no coincide con la portada instalada');
    for (const [path,tipo] of [[js,/javascript|ecmascript/i],[css,/text\/css/i]]) {
      const recurso = await pedir(path);
      if (recurso.status !== 200 || !tipo.test(recurso.headers.get('content-type') || '') ||
          hash(Buffer.from(await recurso.arrayBuffer())) !== m.archivos[path])
        throw Error('Recurso distinto en ' + base + path);
    }
    for (const path of ['/api/auth/check','/api/progreso','/data/temas.json']) {
      const privado = await pedir(path);
      await privado.body?.cancel();
      if (privado.status !== 401) throw Error('Se esperaba 401 en ' + base + path);
    }
  }
  return {sha, version:m.version, verificado:true};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , modo, sha, digest, ejecutado] = process.argv;
  if (modo === 'crear') {
    console.log(JSON.stringify(manifiesto(sha, p => readFileSync(resolve('apps/web/dist' + p)))));
  } else if (modo === 'verificar') {
    console.log(JSON.stringify(await verificar(readFileSync('release.json'), digest, sha, ejecutado)));
  } else throw Error('Modo esperado crear o verificar');
}
