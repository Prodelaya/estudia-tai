import type { FastifyInstance, FastifyRequest } from 'fastify';
import { isDeepStrictEqual } from 'node:util';
import type { DB } from './db.js';
import { leerTema, type Catalogo } from './voz-catalogo.js';
import { validar, type Evento, type Cursor, type Plan, type Lugar } from './voz-esquema.js';

interface Estado {
  sesion_id:string|null;
  fase:'sin_iniciar'|'activa'|'pausada'|'cerrada';
  segundos_conocidos:number;
  tramos_sin_duracion:number;
  cursor:Cursor|null;
  dudas:{duda_id:string;nota:string;tema:number;apartado:string}[];
  plan:Plan & {actualizado_at:number|null};
}
function estado(db:DB, usuario:number) {
  const fila=db.prepare('SELECT revision, datos FROM voz_estado WHERE usuario_id=?').get(usuario) as
    {revision:number;datos:string}|undefined;
  const datos:Estado=fila?JSON.parse(fila.datos):{
    sesion_id:null,fase:'sin_iniciar',segundos_conocidos:0,tramos_sin_duracion:0,
    cursor:null,dudas:[],plan:{minutos:null,tareas:[],actualizado_at:null},
  };
  return {revision:fila?.revision??0,datos};
}
function fallo(statusCode:number,message:string):never {
  throw Object.assign(new Error(message),{statusCode});
}
const conflicto=(mensaje:string):never=>fallo(409,mensaje);
const esPlan=(e:Evento)=>e.tipo==='plan_actualizado'||e.tipo==='pendiente_reabierto';

export async function registrarVoz(app:FastifyInstance, db:DB, raiz?:string, canal:'web'|'tutor'='web') {
  const temas=new Map<number,Catalogo>();
  function catalogo(n:number) {
    if (!raiz) return fallo(503,'No hay temario configurado');
    if (!temas.has(n)) {
      try { temas.set(n,leerTema(raiz,n)); }
      catch { return fallo(503,'Índice de tema no disponible'); }
    }
    return temas.get(n)!;
  }
  function comprobar(l:Lugar) {
    const t=catalogo(l.tema);
    if (t.revision_temario!==l.revision_temario || !t.apartados.some(a=>a.id===l.apartado))
      return conflicto('Actualiza el apartado y su revisión');
    return t;
  }
  function pregunta(l:Lugar,id:string,revision:string) {
    const p=comprobar(l).preguntas.find(q=>q.pregunta_id===id && q.apartado===l.apartado);
    if (!p || p.revision_pregunta!==revision) return conflicto('Pregunta fuera del apartado o desactualizada');
    return p;
  }
  function aplicar(usuario:number, revision:number, d:Estado, e:Evento, ahora:number) {
    const p=e.payload;
    if (e.tipo==='plan_actualizado') {
      p.tareas.forEach(comprobar);
      const total=p.tareas.reduce((s,t)=>s+(t.minutos??0),0);
      if (p.minutos!==null && total>p.minutos) fallo(400,'Las tareas superan el presupuesto de hoy');
      d.plan={...p,actualizado_at:ahora};
      return;
    }
    if (e.tipo==='inicio') {
      if (d.fase==='activa'||d.fase==='pausada') conflicto('Ya hay una sesión en curso');
      if (db.prepare("SELECT 1 FROM voz_eventos WHERE usuario_id=? AND sesion_id=? AND tipo='inicio'").get(usuario,e.sesion_id))
        conflicto('Identificador de sesión ya utilizado');
      d.sesion_id=e.sesion_id;
      d.fase='activa';
      d.segundos_conocidos=0;
      d.tramos_sin_duracion=0;
    } else if (!esPlan(e)) {
      if (d.sesion_id!==e.sesion_id) conflicto('Sesión incorrecta');
      if (e.tipo==='reanudar') {
        if (d.fase!=='pausada') conflicto('No hay pausa activa');
        d.fase='activa';
        return;
      }
      if (d.fase!=='activa' && !(d.fase==='pausada' && e.tipo==='cierre')) conflicto('La sesión no está activa');
    }
    switch(e.tipo) {
      case 'inicio': case 'cursor_actualizado': {
        comprobar(p);
        if (p.abierta) pregunta(p,p.abierta.pregunta_id,p.abierta.revision_pregunta);
        const previa=d.cursor?.abierta;
        // La pausa o un cambio de dispositivo no pueden eliminar una pista ni reordenar opciones.
        if (previa && (!p.abierta || previa.pregunta_id!==p.abierta.pregunta_id ||
            !isDeepStrictEqual(previa.orden,p.abierta.orden) || (previa.ayuda && !p.abierta.ayuda))) {
          const anterior=d.cursor!;
          const vigente=catalogo(anterior.tema).preguntas.some(q=>q.pregunta_id===previa.pregunta_id && q.revision_pregunta===previa.revision_pregunta);
          if (vigente) conflicto('Resuelve antes la pregunta abierta o regístrala sin respuesta');
        }
        d.cursor=p;
        return;
      }
      case 'pausa': case 'cierre':
        if (d.fase==='pausada') {
          if (p.segundos_efectivos!==null) fallo(400,'El tramo ya se contabilizó al pausar');
        } else if (p.segundos_efectivos===null) d.tramos_sin_duracion++;
        else d.segundos_conocidos+=p.segundos_efectivos;
        d.fase=e.tipo==='pausa'?'pausada':'cerrada';
        return;
      case 'duda_abierta':
        if (d.dudas.length>=200 || d.dudas.some(a=>a.duda_id===p.duda_id)) conflicto('Revisa las dudas activas');
        d.dudas.push({duda_id:p.duda_id,nota:p.nota,tema:d.cursor!.tema,apartado:d.cursor!.apartado});
        return;
      case 'duda_resuelta':
        if (!d.dudas.some(a=>a.duda_id===p.duda_id)) conflicto('Esa duda no está abierta');
        d.dudas=d.dudas.filter(a=>a.duda_id!==p.duda_id);
        return;
    }

    const reabrir=e.tipo==='pendiente_reabierto';
    const lugar=reabrir?p:d.cursor!;
    const q=pregunta(lugar,p.pregunta_id,p.revision_pregunta);
    const libre=e.tipo==='respuesta_autonoma';
    const ayuda=e.tipo==='respuesta_con_ayuda';
    if (!reabrir) {
      const ab=d.cursor?.abierta;
      if (!ab || ab.pregunta_id!==p.pregunta_id || ab.revision_pregunta!==p.revision_pregunta)
        return conflicto('La pregunta abierta ha cambiado');
      if (libre && ab.ayuda) conflicto('Hubo ayuda en esta pregunta');
      d.cursor!.abierta=null;
    }
    const resultado=libre||ayuda ? p.elegida===q.ok : null;
    const pendiente=!(libre && resultado);
    db.prepare(`INSERT INTO voz_preguntas
      (usuario_id,pregunta_id,tema,apartado,revision_pregunta,autonomas,aciertos,ayudas,explicaciones,ultimo_fallo,pendiente,revision)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(usuario_id,pregunta_id) DO UPDATE SET
        tema=excluded.tema,apartado=excluded.apartado,revision_pregunta=excluded.revision_pregunta,
        autonomas=autonomas+excluded.autonomas, aciertos=aciertos+excluded.aciertos,
        ayudas=ayudas+excluded.ayudas, explicaciones=explicaciones+excluded.explicaciones,
        ultimo_fallo=coalesce(excluded.ultimo_fallo,ultimo_fallo), pendiente=excluded.pendiente, revision=excluded.revision`)
      .run(usuario,p.pregunta_id,lugar.tema,lugar.apartado,p.revision_pregunta,+libre,+(libre && !!resultado),
        +ayuda,+(e.tipo==='explicacion_sin_respuesta'),libre?Number(!resultado):null,+pendiente,revision);
    return resultado;
  }

  const guardar=db.transaction((usuario:number,e:Evento)=>{
    const anterior=db.prepare('SELECT id AS event_id,revision,registrado_at,cuerpo,resultado FROM voz_eventos WHERE usuario_id=? AND cliente_id=?')
      .get(usuario,e.cliente_id) as {event_id:number;revision:number;registrado_at:number;cuerpo:string;resultado:number|null}|undefined;
    if (anterior) {
      const {cuerpo,...recibo}=anterior;
      if (!isDeepStrictEqual(JSON.parse(cuerpo),e)) conflicto('El identificador ya corresponde a otro evento');
      return recibo;
    }
    const previo=estado(db,usuario);
    if (e.revision_esperada!==previo.revision) conflicto('El progreso cambió en otro dispositivo');
    const revision=previo.revision+1;
    const registrado_at=Date.now();
    const acierto=aplicar(usuario,revision,previo.datos,e,registrado_at);
    const resultado=acierto==null?null:Number(acierto);
    const r=db.prepare(`INSERT INTO voz_eventos
      (usuario_id,cliente_id,sesion_id,tipo,revision,cuerpo,registrado_at,resultado) VALUES (?,?,?,?,?,?,?,?)`)
      .run(usuario,e.cliente_id,e.sesion_id,e.tipo,revision,JSON.stringify(e),registrado_at,resultado);
    db.prepare(`INSERT INTO voz_estado VALUES(?,?,?) ON CONFLICT(usuario_id)
      DO UPDATE SET revision=excluded.revision,datos=excluded.datos`).run(usuario,revision,JSON.stringify(previo.datos));
    return {event_id:Number(r.lastInsertRowid),revision,registrado_at,resultado};
  });

  // Cada instancia autentica por separado, sin confiar en una identidad enviada en el cuerpo.
  function nombre(lugar:Lugar){
    if (!raiz) return null;
    try {
      const t=catalogo(lugar.tema);
      return t.revision_temario===lugar.revision_temario?
        t.apartados.find(a=>a.id===lugar.apartado)?.nombre??null:null;
    } catch { return null; }
  }
  app.get('/api/voz/temas/:tema', async req=>{
    const n=Number((req.params as {tema:string}).tema);
    if (!Number.isInteger(n) || n<1 || n>34) return fallo(400,'Tema incorrecto');
    const t=catalogo(n);
    return {...t,preguntas:t.preguntas.map(({ok,...resto})=>resto)};
  });
  app.get('/api/voz/progreso',async req=>{
    const usuario=req.usuario!.id;
    const q=req.query as Record<string,string>;
    if (Object.keys(q).some(k=>!['desde','limite','filtro'].includes(k)) ||
        !/^\d{1,9}$/.test(q.desde??'0') || !/^\d{1,3}$/.test(q.limite??'50') ||
        !['todas','pendientes','falladas'].includes(q.filtro??'todas') ||
        Array.isArray(q.desde)||Array.isArray(q.limite)) return fallo(400,'Paginación incorrecta');
    const limite=Number(q.limite??50),desde=Number(q.desde??0);
    if (limite<1 || limite>100) return fallo(400,'Límite fuera de rango');
    return db.transaction(()=>{
      const {revision,datos}=estado(db,usuario);
      const filtro=q.filtro==='pendientes'?' AND pendiente=1':q.filtro==='falladas'?' AND ultimo_fallo=1':'';
      const preguntas=db.prepare(`SELECT pregunta_id,tema,apartado,revision_pregunta,autonomas,aciertos,ayudas,
        explicaciones,ultimo_fallo,pendiente FROM voz_preguntas WHERE usuario_id=?${filtro}
        ORDER BY revision DESC LIMIT ? OFFSET ?`).all(usuario,limite+1,desde);
      const resumen=`SELECT tema, APARTADO, COUNT(*) unicas, SUM(autonomas) autonomas, SUM(aciertos) aciertos,
        SUM(ayudas) ayudas, SUM(explicaciones) explicaciones, SUM(pendiente) pendientes
        FROM voz_preguntas WHERE usuario_id=? GROUP BY tema`;
      return {revision,...datos,nombre_apartado:datos.cursor?nombre(datos.cursor):null,
        plan:{...datos.plan,tareas:datos.plan.tareas.map(t=>({...t,nombre:nombre(t)}))},
        preguntas:preguntas.slice(0,limite),siguiente:preguntas.length>limite?desde+limite:null,
        por_tema:db.prepare(resumen.replace('APARTADO','NULL AS apartado')).all(usuario),
        por_apartado:db.prepare(resumen+',apartado').all(usuario)};
    })();
  });
  app.get('/api/voz/plan',async req=>{
    const {revision,datos}=estado(db,req.usuario!.id);
    return {revision,...datos.plan,tareas:datos.plan.tareas.map(t=>({...t,nombre:nombre(t)})),fuente:'cuenta',consultado_at:Date.now()};
  });
  for (const ruta of ['/api/voz/eventos','/api/voz/plan/eventos']) {
    app.post(ruta,{bodyLimit:16384,config:{rateLimit:{max:120,timeWindow:'1 minute'}}},async (req:FastifyRequest)=>{
      if (canal==='web' && (req.headers['x-estudia-usuario']!==req.usuario!.nombre || req.headers['x-tai-confirmar']!=='voz'))
        return fallo(403,'Confirma la escritura desde tu cuenta');
      const evento=req.body;
      if (!validar(req,evento) || esPlan(evento)!==ruta.includes('/plan/')) return fallo(400,'Evento inválido');
      return guardar.immediate(req.usuario!.id,evento);
    });
  }
}
