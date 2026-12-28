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

import { createHash } from 'node:crypto';
import { manifiesto, verificar } from './release.mjs';
test('la verificación posterior exige el proceso, el manifiesto, los dos orígenes y los privados', async () => {
  const sha='a'.repeat(40);
  const bytes=Buffer.from(JSON.stringify(manifiesto(sha,p=>p==='/index.html'?html:p)));
  const digest=createHash('sha256').update(bytes).digest('hex');
  const urls=[];
  const pedir=async url=>{
    urls.push(url);
    const p=new URL(url).pathname;
    if(/^\/(api|data)\//.test(p)) return new Response(null,{status:401});
    return new Response(p==='/'?html:p,{headers:{'content-type':p==='/'?'text/html':p.endsWith('js')?'application/javascript':'text/css'}});
  };
  assert((await verificar(bytes,digest,sha,sha,pedir)).verificado);
  assert.equal(urls.length,12);
  assert.match(urls[0],/^http:\/\/127/);
  assert.match(urls[6],/^https:\/\/tai\./);
  await assert.rejects(verificar(bytes,digest,sha,'b'.repeat(40),pedir));
  await assert.rejects(verificar(bytes,'0'.repeat(64),sha,sha,pedir));
  for (const fin of ['/',version.js,version.css,'/api/auth/check','/api/progreso','/data/temas.json']) {
    await assert.rejects(verificar(bytes,digest,sha,sha,async url=>{
      const r=await pedir(url);
      return url==='https://tai.prodelaya.dev'+fin?new Response('otro',{headers:r.headers}):r;
    }));
  }
});
