import test from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, lstatSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { request } from 'node:http';
import { abrir } from './db.js';
import { crearApp } from './app.js';
import { hashear } from './auth.js';
import { abrirTutor } from './tutor.js';
import { ejecutar } from '../../../deploy/tai-tutor.mjs';

const dirContenido=fileURLToPath(new URL('../../../content', import.meta.url));
const dispositivo='tutor-de-prueba';
const url='/api/voz/vinculo';
const denegado={status:403};

test('el tutor se limita a su cuenta y respeta lectura, escritura, revocación y caducidad',{skip:!process.getuid},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'tai-sock-'));
  const socketPath=join(dir,'voz.sock');
  const db=abrir(':memory:');
  t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
  chmodSync(dir,0o777);
  await assert.rejects(abrirTutor(db,dirContenido,1,dispositivo,dir));
  chmodSync(dir,0o700);
  const tutor=await abrirTutor(db,dirContenido,1,dispositivo,dir);
  t.after(()=>tutor.cerrar());
  assert(lstatSync(socketPath).isSocket());
  assert.equal(lstatSync(socketPath).mode&0o777,0o660);
  const passwordHash=await hashear('prueba-web');
  const app=await crearApp({db,dirContenido,passwordHash,secreto:'x'.repeat(40),cookieSegura:false,tutor});
  t.after(()=>app.close());
  db.prepare('UPDATE usuarios SET password_hash=? WHERE id=2').run(passwordHash);
  const usuario=async (id:number)=>{
    const nombre=(db.prepare('SELECT nombre FROM usuarios WHERE id=?').get(id) as {nombre:string}).nombre;
    const r=await app.inject({method:'POST',url:'/api/login',payload:{usuario:nombre,password:'prueba-web'}});
    assert.equal(r.statusCode,200);
    const headers={cookie:String(r.headers['set-cookie']).split(';')[0],'x-estudia-usuario':nombre,'x-tai-confirmar':'vinculo'};
    return {
      get:(path=url)=>app.inject({url:path,headers}),
      post:(acceso:string,h:Record<string,string>=headers)=>app.inject({method:'POST',url,headers:h,payload:{dispositivo,acceso}}),
      headers,
    };
  };
  const consultar=(path:string,headers={})=>new Promise((resolve,reject)=>{
    request({path,headers,socketPath,agent:false},res=>{res.resume();resolve(res.statusCode);}).on('error',reject).end();
  });
  const cli=(args:string[],dato?:object)=>ejecutar(args,[JSON.stringify(dato)],socketPath);
  const progreso=()=>cli(['progreso']);
  const a=await usuario(1), b=await usuario(2);
  assert.equal((await app.inject({url})).statusCode,401);
  assert.equal((await a.get()).json().acceso,'ninguno');
  assert.equal((await b.get()).json().disponible,false);
  assert.equal((await b.post('guardar')).statusCode,403);
  assert.equal((await a.post('guardar',{cookie:a.headers.cookie})).statusCode,403);
  assert.equal((await a.post('guardar',{...a.headers,'sec-fetch-site':'cross-site'})).statusCode,403);
  await assert.rejects(progreso(),denegado);
  assert.equal((await a.post('leer')).json().acceso,'leer');
  assert.equal((await progreso()).revision,0);
  assert.equal(await consultar('/api/voz/progreso',{cookie:b.headers.cookie}),403);
  assert.equal(await consultar('/api/voz/vinculo'),404);
  assert.equal(await consultar('/api/export'),404);
  assert.equal(await consultar('/api/usuarios'),404);
  const tema=await cli(['tema','21']);
  const apartado=tema.apartados.find((a:{nombre:string})=>a.nombre==='HTML');
  const pregunta=await cli(['tema','21','t21-h-001']);
  assert(pregunta.pregunta.q);
  assert.equal(pregunta.pregunta.ok,undefined);
  const payload={tema:21,apartado:apartado.id,revision_temario:tema.revision_temario,ancla:'HTML de prueba',abierta:null};
  const e={version:1,cliente_id:'evento-0001',sesion_id:'sesion-0001',tipo:'inicio',revision_esperada:0,payload};
  await assert.rejects(cli(['evento'],e),denegado);
  assert.equal((await a.post('guardar')).json().acceso,'guardar');
  await assert.rejects(cli(['evento'],{...e,usuario_id:2}),{status:400});
  const recibo=await cli(['evento'],e);
  assert.equal(recibo.revision,1);
  assert.deepEqual(await cli(['evento'],e),recibo);
  const fin={...e,cliente_id:'evento-0002',tipo:'pausa',revision_esperada:1,payload:{segundos_efectivos:null}};
  await cli(['evento'],fin);
  const vista=(await a.get('/api/voz/progreso')).json();
  assert.equal(vista.fase,'pausada');
  assert.equal(vista.nombre_apartado,'HTML');
  assert.equal(vista.cursor.ancla,payload.ancla);
  assert.equal(vista.tramos_sin_duracion,1);
  assert.equal((await b.get('/api/voz/progreso')).json().revision,0);
  assert.equal((await progreso()).revision,2);
  assert.equal((await a.post('ninguno')).json().acceso,'ninguno');
  await assert.rejects(progreso(),denegado);
  await assert.rejects(cli(['evento'],fin),denegado);
  assert.equal((await a.post('leer')).json().acceso,'leer');
  db.prepare('UPDATE voz_vinculos SET expira=?').run(Date.now()-1);
  await assert.rejects(progreso(),denegado);
  assert.equal((await a.get()).json().acceso,'ninguno');
});
