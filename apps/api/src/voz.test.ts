import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir } from './db.js';
import { crearApp } from './app.js';
import { hashear } from './auth.js';

const dirContenido=fileURLToPath(new URL('../../../content', import.meta.url));
const sesion_id='prueba-sesion';
const sobre=(revision_esperada:number,tipo:string,payload:object,cliente_id='prueba-id-'+revision_esperada)=>
  ({version:1,cliente_id,sesion_id,tipo,revision_esperada,payload});

async function laboratorio(t:TestContext) {
  const db=abrir(':memory:');
  const passwordHash=await hashear('prueba-web');
  const app=await crearApp({db,dirContenido,passwordHash,secreto:'x'.repeat(40),cookieSegura:false});
  t.after(async()=>{ await app.close(); db.close(); });
  db.prepare('UPDATE usuarios SET password_hash=? WHERE id=2').run(passwordHash);
  const usuario=async (id:number)=>{
    const nombre=(db.prepare('SELECT nombre FROM usuarios WHERE id=?').get(id) as {nombre:string}).nombre;
    const r=await app.inject({method:'POST',url:'/api/login',payload:{usuario:nombre,password:'prueba-web'}});
    assert.equal(r.statusCode,200);
    const headers={cookie:String(r.headers['set-cookie']).split(';')[0],'x-estudia-usuario':nombre,'x-tai-confirmar':'voz'};
    return {
      get:(path='progreso')=>app.inject({url:'/api/voz/'+path,headers}),
      post:(payload:object,plan=false)=>app.inject({method:'POST',url:'/api/voz/'+(plan?'plan/':'')+'eventos',headers,payload}),
      headers,
    };
  };
  const a=await usuario(1);
  const tema=(await a.get('temas/21')).json();
  const q=tema.preguntas.find((p:{local:string})=>p.local==='t21-h-001');
  assert.equal(q.ok,undefined);
  const lugar={tema:21,apartado:q.apartado,revision_temario:tema.revision_temario};
  const ref={pregunta_id:q.pregunta_id,revision_pregunta:q.revision_pregunta};
  const cursor={...lugar,ancla:'Listas HTML',abierta:{...ref,orden:['a','b','c','d'],ayuda:null}};
  return {app,db,usuario,a,lugar,ref,cursor};
}

test('repetición concurrente, conflictos, dos cuentas y reversión tras error',async t=>{
  const {app,a,db,usuario,cursor,ref}=await laboratorio(t);
  const b=await usuario(2);
  const inicio=sobre(0,'inicio',cursor);
  const [x,y]=await Promise.all([a.post(inicio),a.post({...inicio,payload:{...cursor}})]);
  assert.equal(x.statusCode,200,x.body);
  assert.deepEqual(x.json(),y.json());
  assert.equal((await a.post({...inicio,payload:{...cursor,ancla:'otro'}})).statusCode,409);
  assert.equal((await a.post(sobre(0,'inicio',cursor,'id-diferente'))).statusCode,409);
  assert.equal((await b.get()).json().revision,0);
  assert.equal((await b.post(inicio)).statusCode,200);
  const resp=sobre(1,'respuesta_autonoma',{...ref,elegida:'b'});
  db.exec("CREATE TRIGGER simular_fallo BEFORE INSERT ON voz_eventos BEGIN SELECT RAISE(ABORT,'abortar'); END;");
  assert.equal((await a.post(resp)).statusCode,500);
  assert.equal((await a.get()).json().preguntas.length,0);
  assert.equal((await a.get()).json().revision,1);
  db.exec('DROP TRIGGER simular_fallo');
  const resultado=await a.post(resp);
  assert.equal(resultado.json().resultado,1);
  assert.deepEqual((await a.post({...resp,payload:{elegida:'b',...ref}})).json(),resultado.json());
  assert.equal((await b.get()).json().revision,1);
  const exp=(await app.inject({url:'/api/export',headers:a.headers})).json();
  assert.equal(exp.voz.length,2);
  assert.equal(exp.respuestas.length,0);
  assert.equal(exp.intentos.length,0);
  assert.equal((await a.get()).json().por_apartado[0].aciertos,1);
});

test('la sesión exige confirmación, cuenta, esquema cerrado y revisión real de la pregunta',async t=>{
  const {app,a,cursor}=await laboratorio(t);
  const payload=sobre(0,'inicio',cursor);
  assert.equal((await app.inject({url:'/api/voz/progreso'})).statusCode,401);
  assert.equal((await app.inject({method:'POST',url:'/api/voz/eventos',headers:{cookie:a.headers.cookie},payload})).statusCode,403);
  for (const mal of [{...payload,usuario_id:2},{...payload,revision_esperada:'0'},
    {...payload,payload:{...cursor,audio:'datos'}},{...payload,tipo:'sql'},
    {...payload,payload:{...cursor,abierta:{...cursor.abierta,orden:['a','a','c','d']}}}])
    assert.equal((await a.post(mal)).statusCode,400);
  assert.equal((await a.post(payload,true)).statusCode,400);
  assert.equal((await a.get('progreso?limite=101')).statusCode,400);
  assert.equal((await a.post({...payload,payload:{...cursor,revision_temario:'b'.repeat(64)}})).statusCode,409);
  assert.equal((await a.get()).json().revision,0);
});

test('pregunta y pista sobreviven a la pausa, se separan ayuda, explicación y fallo',async t=>{
  const {a,cursor,ref,lugar}=await laboratorio(t);
  const conPista={...cursor,abierta:{...cursor.abierta,ayuda:'Pista anterior'}};
  const enviar=async (r:number,tipo:string,p:object,plan=false)=>{
    const res=await a.post(sobre(r,tipo,p),plan);
    assert.equal(res.statusCode,200,res.body); return res.json();
  };
  await enviar(0,'inicio',conPista);
  await enviar(1,'pausa',{segundos_efectivos:null});
  const pausa=(await a.get()).json();
  assert.deepEqual(pausa.cursor,conPista);
  assert.equal(pausa.tramos_sin_duracion,1);
  await enviar(2,'reanudar',{});
  assert.equal((await a.post(sobre(3,'respuesta_autonoma',{...ref,elegida:'b'}))).statusCode,409);
  assert.equal((await a.post(sobre(3,'cursor_actualizado',cursor))).statusCode,409);
  await enviar(3,'respuesta_con_ayuda',{...ref,elegida:'b',ayuda:'Pista anterior'});
  await enviar(4,'cursor_actualizado',cursor);
  await enviar(5,'explicacion_sin_respuesta',ref);
  assert.equal((await a.get('progreso?filtro=falladas')).json().preguntas.length,0);
  await enviar(6,'cursor_actualizado',cursor);
  await enviar(7,'respuesta_autonoma',{...ref,elegida:'a'});
  const p=(await a.get('progreso?filtro=falladas')).json().preguntas[0];
  assert.deepEqual([p.autonomas,p.aciertos,p.ayudas,p.explicaciones,p.pendiente],[1,0,1,1,1]);
  await enviar(8,'duda_abierta',{duda_id:'duda-001',nota:'Diferenciar ol de ul'});
  await enviar(9,'duda_resuelta',{duda_id:'duda-001'});
  await enviar(10,'cierre',{segundos_efectivos:300});
  assert.equal((await a.get()).json().segundos_conocidos,300);
  await enviar(11,'plan_actualizado',{minutos:null,tareas:[{...lugar,minutos:null}]},true);
  assert.equal((await a.get('plan')).json().tareas.length,1);
  await enviar(12,'pendiente_reabierto',{...lugar,...ref},true);
  assert.equal((await a.get()).json().por_tema[0].pendientes,1);
});

test('migración v3 a v5, reapertura y backup conservan las tablas preexistentes',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'tai-voz-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'lab.db');
  const db=abrir(file);
  db.exec(`DROP TABLE voz_vinculos; DROP TABLE voz_preguntas; DROP TABLE voz_estado; DROP TABLE voz_eventos;
    PRAGMA user_version=3;
    INSERT INTO respuestas(pregunta_id,elegida,acierto,ts,usuario_id) VALUES('ejemplo','b',1,123,1),('ejemplo','c',0,124,2);
    INSERT INTO sesiones(token,expira,usuario_id) VALUES('sesion-ficticia',9999999999999,2);
    INSERT INTO marcas(pregunta_id,nota,ts) VALUES('ejemplo','nota',123);
    INSERT INTO srs(tarjeta_id,facilidad,intervalo,repeticiones,vence,ts) VALUES('tarjeta',2,3,4,5,6);
    INSERT INTO intentos(examen_id,partes,notas,respuestas,ts) VALUES('ejemplo','[]','{}','{}',10);
    INSERT INTO invitaciones(usuario_id,token_hash,expira) VALUES(3,'ficticio',123);`);
  const datos=(base:typeof db)=>['usuarios','sesiones','invitaciones','respuestas','intentos','marcas','srs']
    .map(tabla=>base.prepare('SELECT * FROM '+tabla+' ORDER BY rowid').all());
  const antes=datos(db);
  db.close();
  const migrada=abrir(file);
  assert.deepEqual(datos(migrada),antes);
  assert.equal(migrada.pragma('user_version',{simple:true}),5);
  await migrada.backup(join(dir,'copia.db'));
  migrada.close();
  copyFileSync(join(dir,'copia.db'),join(dir,'restaurada.db'));
  for(const path of [file,join(dir,'restaurada.db')]){
    const copia=abrir(path);
    assert.equal(copia.pragma('integrity_check',{simple:true}),'ok');
    assert.deepEqual(copia.pragma('foreign_key_check'),[]);
    assert.deepEqual(datos(copia),antes);
    copia.close();
  }
});
