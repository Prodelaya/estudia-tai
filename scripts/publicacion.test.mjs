import { test } from 'node:test';
import assert from 'node:assert/strict';
import { identificar,comparar } from './comprobar-publicacion.mjs';
const html='<meta name="tai-version" content="2026.12.28.1"><script type="module" src="/assets/index-AB_cd.js"></script><link href="/assets/index-12-34.css">';
const version=identificar(html);
test('identifica la portada compilada y compara sus dos recursos',()=>{
  assert.equal(version.version,'2026.12.28.1');
  assert(comparar(version,identificar(html)));
  assert(!comparar(version,identificar(html.replace('AB_cd','otra'))));
  assert(!comparar(version,identificar(html.replace('12-34','otra'))));
});
test('el marcador ausente, una respuesta vacía o un error no confirman publicación',()=>{
  assert(!comparar(version,identificar(html.replace('tai-version','antigua'))));
  assert(!comparar(identificar(''),identificar('')));
  assert(!comparar(version,null));
});
