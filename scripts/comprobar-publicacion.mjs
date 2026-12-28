// Solo lectura. Compara los identificadores públicos sin iniciar sesión ni tocar la base de datos.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const publica='https://tai.prodelaya.dev/';
const local='http://127.0.0.1:3002/';
const meta=html=>html.match(/<meta\b[^>]*name=["']tai-version["'][^>]*content=["']([.\w-]+)["']/i)?.[1];
export function identificar(html){
  const js=html.match(/\bsrc=["'](\/assets\/index-[\w-]+\.js)["']/)?.[1];
  const css=html.match(/\bhref=["'](\/assets\/index-[\w-]+\.css)["']/)?.[1];
  return {version:meta(html),js,css};
}
export function comparar(origen,otra){
  return !!origen?.version && !!origen.js && !!origen.css &&
    origen.version===otra?.version && origen.js===otra.js && origen.css===otra.css;
}
function archivo(ruta){
  try{return identificar(readFileSync(ruta,'utf8'));}catch{return null;}
}
function git(...args){
  try{return execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch{return '';}
}
function mostrar(nombre,x){
  console.log(nombre, x ? [x.version??'sin marcador',x.js??'sin JS de la app',x.css??'sin CSS de la app'].join(' · ') : 'no disponible');
}
async function obtener(base){
  const url=new URL(base);
  url.searchParams.set('comprobar',String(Date.now()));
  const get=u=>fetch(u,{redirect:'error',headers:{'cache-control':'no-cache'},signal:AbortSignal.timeout(9000)});
  try{
    const r=await get(url);
    if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error();
    const version=identificar(await r.text());
    if(version.js&&version.css){
      for(const path of [version.js,version.css]){
        const rec=await get(new URL(path,base));
        const tipo=rec.headers.get('content-type')??'';
        await rec.body?.cancel();
        if(!rec.ok||!(path.endsWith('.js')?/javascript|ecmascript/i.test(tipo):tipo.includes('text/css')))throw Error();
      }
    }
    return version;
  }catch{return null;}
}
async function ejecutar(){
  const servidor=process.argv.includes('--local');
  const origen=archivo('apps/web/index.html'),dist=archivo('apps/web/dist/index.html');
  if(servidor){
    const commit=git('rev-parse','--short','HEAD');
    const remoto=git('rev-parse','--short','refs/remotes/origin/main');
    console.log('Revisión local',commit||'desconocida','· última referencia local de origin/main',remoto||'desconocida');
    if(commit&&remoto&&commit!==remoto)console.log('La copia de trabajo difiere de la última referencia de main disponible. Comprobar la actualización del repositorio.');
  }
  mostrar('Compilación',dist);
  const web=await obtener(publica);
  mostrar('Dominio',web);
  if(!dist||!origen?.version||origen.version!==dist.version) {
    console.error('Falta la compilación o su versión difiere del código fuente.');
    return false;
  }
  if(servidor){
    const proceso=await obtener(local);
    mostrar('Servicio local de la configuración PM2 de referencia',proceso);
    if(!proceso)console.log('Comprobar el gestor de procesos y el puerto. En Docker o con otra configuración este puerto puede no utilizarse.');
    else if(!comparar(dist,proceso))console.log('El proceso apunta a otra compilación. Comprobar el directorio servido y el reinicio.');
    else if(!comparar(proceso,web))console.log('El proceso local está al día. Revisar la ruta del proxy, el túnel y la caché.');
  }
  if(!web){console.error('No se pudo confirmar la portada y sus recursos públicos.');return false;}
  if(!comparar(dist,web)){
    console.error(web.version===dist.version?'El marcador coincide, pero la compilación difiere. Comprobar el entorno de construcción.':'El dominio no está sirviendo la versión esperada.');
    return false;
  }
  console.log('Versión, JavaScript y CSS públicos verificados.');
  return true;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href && !await ejecutar()){
  // En una propuesta todavía no publicada una diferencia es normal.
  if(process.argv.includes('--previo'))console.log('::notice::Comprobación de la versión anterior a publicar la propuesta.');
  else process.exitCode=1;
}
