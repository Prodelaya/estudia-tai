import Fastify, { type FastifyInstance } from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { chmodSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import type { DB } from './db.js';
import { registrarVoz } from './voz.js';

export interface TutorLocal {
  cuenta:number;
  dispositivo:string;
  cerrar:()=>Promise<void>;
}
const duracion=90*24*60*60*1000;
type Permiso={escritura:number; expira:number};

function permiso(db:DB,t:TutorLocal) {
  return db.prepare(`SELECT escritura,expira FROM voz_vinculos
    WHERE usuario_id=? AND dispositivo=? AND revocado IS NULL AND expira>?`)
    .get(t.cuenta,t.dispositivo,Date.now()) as Permiso|undefined;
}

// Solo en la instancia web autenticada. El cliente de estudio nunca recibe acceso a estas rutas.
export function registrarVinculo(app:FastifyInstance, db:DB, tutor?:TutorLocal) {
  function consultar(id:number) {
    if (!tutor || id!==tutor.cuenta) return {disponible:false};
    const p=permiso(db,tutor);
    return {disponible:true,dispositivo:tutor.dispositivo,
      acceso:p?(p.escritura?'guardar':'leer'):'ninguno',expira:p?.expira??null};
  }
  app.get('/api/voz/vinculo',async req=>consultar(req.usuario!.id));
  app.post('/api/voz/vinculo',{bodyLimit:512},async(req,rep)=>{
    const u=req.usuario!;
    if (!tutor || u.id!==tutor.cuenta || req.headers['x-estudia-usuario']!==u.nombre ||
        req.headers['x-tai-confirmar']!=='vinculo' ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin'))
      return rep.code(403).send({error:'Confirma desde tu cuenta'});
    const b=req.body as {dispositivo?:string;acceso?:string}|null;
    if (!b || b.dispositivo!==tutor.dispositivo || Object.keys(b).length!==2 ||
        (b.acceso!=='leer' && b.acceso!=='guardar' && b.acceso!=='ninguno'))
      return rep.code(400).send({error:'Permiso inválido'});
    const ahora=Date.now();
    if (b.acceso==='ninguno') {
      db.prepare('UPDATE voz_vinculos SET revocado=? WHERE usuario_id=? AND dispositivo=?')
        .run(ahora,u.id,tutor.dispositivo);
    } else {
      db.prepare(`INSERT INTO voz_vinculos(usuario_id,dispositivo,escritura,expira) VALUES(?,?,?,?)
        ON CONFLICT(usuario_id,dispositivo) DO UPDATE SET escritura=excluded.escritura,
          expira=excluded.expira,revocado=NULL`).run(u.id,tutor.dispositivo,Number(b.acceso==='guardar'),ahora+duracion);
    }
    return consultar(u.id);
  });
}

// El socket pertenece a un único dispositivo y cuenta configurados por el operador.
// Acceso por permisos Unix del directorio y del socket. No hay listener TCP, cookie ni token de usuario.
export async function abrirTutor(db:DB, contenido:string, cuenta:number, dispositivo:string,
  directorio='/run/estudia-tai-tutor'):Promise<TutorLocal> {
  const d=lstatSync(directorio);
  if (!process.getuid || !d.isDirectory() || d.uid!==process.getuid() || (d.mode&0o027)!==0 ||
      !Number.isSafeInteger(cuenta) || cuenta<1 || !/^[a-z0-9][a-z0-9_-]{2,63}$/.test(dispositivo))
    throw Error('Configuración local no válida');
  const privado=Fastify({logger:false,bodyLimit:16384,requestTimeout:10000});
  const tutor={cuenta,dispositivo,cerrar:()=>privado.close()};
  await privado.register(rateLimit,{global:true,max:120,timeWindow:'1 minute',keyGenerator:()=>dispositivo});
  privado.decorateRequest('usuario',null);
  privado.addHook('preHandler',async(req,rep)=>{
    const p=permiso(db,tutor);
    const u=db.prepare('SELECT id,nombre FROM usuarios WHERE id=? AND password_hash IS NOT NULL')
      .get(cuenta) as {id:number;nombre:string}|undefined;
    if (!p || !u || req.headers.cookie || req.headers.authorization || req.headers['x-estudia-usuario'] ||
        (req.method!=='GET' && (!p.escritura || req.method!=='POST')))
      return rep.code(403).send({error:'Sin permiso de estudio'});
    req.usuario=u;
  });
  await registrarVoz(privado,db,contenido,'tutor');
  const path=join(directorio,'voz.sock');
  try {
    await privado.listen({path});
    chmodSync(path,0o660);
    return tutor;
  } catch(error) {
    await privado.close();
    throw error;
  }
}
