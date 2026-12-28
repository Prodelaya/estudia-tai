import type { ContenidoTema, PreguntaTema, ResumenPregunta, Tema, Intento } from './tipos';
import { idProgreso } from './datos';
import { evaluable } from './repaso';

export const apartado = (q: PreguntaTema) => q.epigrafe?.trim() || 'General';
export const estricta = (q: PreguntaTema) => q.tipo === 'historica' && !!q.ref && q.texto === 'literal' && q.clave === 'oficial' && q.origen?.anio !== 2007;
export function aptas(c:ContenidoTema){
  const validas=new Map<string,PreguntaTema>();
  const retiradas=new Set(c.preguntas.filter(p=>!evaluable(p)).map(idProgreso));
  for (const q of c.preguntas) {
    const id=idProgreso(q);
    if(!retiradas.has(id)&&!validas.has(id))validas.set(id,q);
  }
  return [...validas.values()];
}
export const retenida = (r?: ResumenPregunta, ahora=Date.now()) =>
  !!r && r.ultima===1 && (r.racha??0)>=2 && r.ts - (r.ts_racha??r.ts)>=86400000 && ahora-r.ts<=30*86400000;
export type Ficha = Tema & { banco: ContenidoTema };
export type Lectura = { titulo:string; vistos:string[]; repetir:string[]; tema:number; punto:string };
export const sinLectura:Lectura={titulo:'',vistos:[],repetir:[],tema:0,punto:''};

// Solo se lee el resumen de reanudación y las filas de intentos. El inventario pendiente nunca suma.
export function leerRegistro(md:string, fichas:Ficha[]): Lectura {
  const cabecera=md.split(/^## (?!Retomar aquí)/im)[0];
  const tema=Number(cabecera.match(/tema\s+(\d+)/i)?.[1]);
  const ficha=fichas.find(t=>t.n===tema);
  if(!ficha) throw new Error('Falta el número de tema en «Retomar aquí».');
  const porId=new Map<string,PreguntaTema>();
  for (const q of aptas(ficha.banco)) {porId.set(q.id,q);porId.set(idProgreso(q),q);}
  const vistos=new Set<string>(), repetir=new Set<string>();
  for(const l of md.split(/\r?\n/)){
    if(!/^\s*\|/.test(l)) continue;
    const campos=l.split('|').slice(1).map(s=>s.trim().replace(/[*`]/g,''));
    const p=porId.get(campos[0])??porId.get(campos[1]);
    if(!p||!campos[2]||/pendiente de responder|pregunta abierta/i.test(l))continue;
    const id=idProgreso(p);
    vistos.add(id);
    if(/ayuda|pista|adelant|sin respuesta|duda|incorrect|reforzar|repetir|insisti|no consta/i.test(l)) repetir.add(id);
  }
  const punto=(cabecera.match(/pr[oó]ximo punto[.:*\s]+([^\n]+)/i)?.[1]??'Revisar el punto de reanudación del proyecto').slice(0,480);
  return {tema,titulo:ficha.titulo,punto,vistos:[...vistos],repetir:[...repetir]};
}

export function estadistica(qs:PreguntaTema[],hist:Map<string,ResumenPregunta>,voz:Lectura=sinLectura,ahora=Date.now()) {
  const reales=qs.filter(q=>q.tipo==='historica');
  const estrictas=reales.filter(estricta);
  const rec=estrictas.filter(q=>q.origen && q.origen.anio>=2022&&!q.origen.reserva);
  const serie=new Map<string,{test:number;supuesto:number;reserva:number;otras:number}>();
  for(const p of reales){
    if(!p.origen)continue;
    const o=p.origen,k=o.anio+(['ext','extraordinaria'].includes(o.conv??'')?' ext.':'');
    const g=serie.get(k)??{test:0,supuesto:0,reserva:0,otras:0};
    g[o.reserva?'reserva':!estricta(p)?'otras':o.parte==='ej1'?'test':'supuesto']++;
    serie.set(k,g);
  }
  const registro=qs.map(q=>hist.get(idProgreso(q))).filter((r):r is ResumenPregunta=>!!r);
  const primeros=registro.filter(r=>r.primera===0||r.primera===1);
  const seguras=registro.filter(r=>retenida(r,ahora)).length;
  const fallos=registro.filter(r=>!r.ultima).length;
  const repetidas=qs.filter(q=>voz.repetir.includes(idProgreso(q))&&!retenida(hist.get(idProgreso(q)),ahora)).length;
  const aciertos=primeros.filter(r=>r.primera===1).length;
  // No se asigna un acierto a una lectura, ni se usa repetir una misma pregunta como nueva muestra.
  const facilidad=(aciertos+2)/(primeros.length+4);
  const necesidad=Math.max(.08,(1-facilidad)*.67+.33*(1-seguras/Math.max(1,qs.length)));
  return {serie:[...serie].sort(([a],[b])=>b.localeCompare(a)),total:qs.length,reales:reales.length,estrictas:estrictas.length,
    test:rec.filter(q=>q.origen?.parte==='ej1').length, sup:rec.filter(q=>q.origen?.parte==='b3').length,
    reservas:reales.filter(q=>q.origen?.reserva).length, vistas:registro.length,
    leidas:qs.filter(q=>voz.vistos.includes(idProgreso(q))).length, seguras, fallos, repetidas,
    aciertos, primeros:primeros.length, necesidad};
}

export function partesRecientes(intentos:Intento[]) {
  // Una medida por control, nunca un reintento o un examen antiguo con otro diseño.
  const usados=new Set<string>();
  return [...intentos].sort((a,b)=>a.ts-b.ts).filter(i=>{
    if(!i.examen_id.startsWith('Control_')||usados.has(i.examen_id))return false;
    usados.add(i.examen_id);
    return i.modo==='simulacro'&&i.limite===120&&i.notas.ej1?.inedito===true&&i.notas.b23?.inedito===true
      &&i.notas.ej1.n===80&&i.notas.b23.n===20&&i.notas.ej1.b<80&&i.notas.b23.b<20&&Number.isFinite(i.notas.ej1.neta)&&Number.isFinite(i.notas.b23.neta);
  }).slice(-5);
}
export function prioridad(fichas:Ficha[],hist:Map<string,ResumenPregunta>,intentos:Intento[],voz=sinLectura,cuotaII=7,ahora=Date.now(),tiempos:Record<string,number>={}) {
  const medidas=partesRecientes(intentos);
  const riesgo=(p:string,objetivo:number)=>medidas.length ? 1+Math.min(1,Math.max(0,1-Math.min(...medidas.map(i=>i.notas[p].neta??0))/objetivo)) : 1;
  const rt=riesgo('ej1',40),rs=riesgo('b23',13);
  const suma=(b:string)=>fichas.filter(t=>t.bloque===b).reduce((a,t)=>a+(t.sup_2027??0),0)||1;
  const ii=suma('II'),iii=suma('III');
  return fichas.flatMap(t=>{
    const ps=aptas(t.banco),grupos=new Map<string,PreguntaTema[]>();
    for(const q of ps){const e=apartado(q);if(!grupos.has(e))grupos.set(e,[]);grupos.get(e)!.push(q);}
    const total=estadistica(ps,hist,voz,ahora);
    const cupo=t.bloque==='II'?cuotaII/ii:t.bloque==='III'?(20-cuotaII)/iii:0;
    const n=grupos.size;
    return [...grupos].map(([nombre,qs])=>{
      const s=estadistica(qs,hist,voz,ahora);
      // Se reparte el peso del tema con suavizado. Las reservas no cuentan como aparición ordinaria.
      // Dos observaciones de suavizado por tema. La masa previa crece con la amplitud del apartado.
      const previo=2*qs.length/ps.length;
      const pt=(t.test_2027??0)*.625*(s.test+previo)/(total.test+2);
      const pp=(t.sup_2027??0)*cupo*2.5*(s.sup+previo)/(total.sup+2);
      const clave=t.n+'|'+nombre;
      const minutos=Math.max(5,Math.round(tiempos[clave]??((t.horas_foco??t.horas)*60*(.5/n+.5*qs.length/ps.length))));
      const urgencia=1+Math.min(.5,(s.fallos+s.repetidas)/(s.vistas+4));
      const peso=pt*rt+pp*rs;
      const valor=peso*s.necesidad*urgencia*60/minutos;
      return {t,nombre,s,pt,pp,minutos,valor,clave,ids:[...qs].sort((a,b)=>Number(estricta(b))-Number(estricta(a))||Number(b.tipo==='historica')-Number(a.tipo==='historica')).map(idProgreso),
        motivo:s.repetidas?'Volver a preguntar sin ayuda':s.fallos?'Corregir errores o blancos':s.primeros<3?'Medir el nivel inicial':s.seguras?'Revisar lo no retenido':'Confirmar sin mirar la solución'};
    });
  }).sort((a,b)=>b.valor-a.valor||a.t.n-b.t.n||a.nombre.localeCompare(b.nombre,'es'));
}
export type Propuesta=ReturnType<typeof prioridad>[number];
export function plan(orden:Propuesta[], minutos:number|null) {
  let quedan=minutos??Infinity;
  const sesion:{fila:Propuesta;tiempo:number}[]=[];
  for(const fila of orden) {
    if(quedan<1||(!minutos&&sesion.length))break;
    const tiempo=Math.min(quedan,fila.minutos);
    sesion.push({fila,tiempo});quedan-=tiempo;
  }
  return sesion;
}
export function guion(t:Tema,nombre:string,ids:string[],minutos?:number) {
  const n=String(t.n).padStart(2,'0');
  return [
    'Continuemos en el proyecto TAI. Lee AGENTS.md y PROGRESO.md privados antes de empezar. Respeta cualquier pregunta abierta y mi punto de lectura.',
    'Objetivo de la sesión · Tema '+t.n+' ('+t.boe+'), '+t.titulo+' · '+nombre+'. '+(minutos?'Dispongo de unos '+minutos+' minutos.':'Sin duración fija.'),
    'Consulta Prodelaya/estudia-tai en main. Usa content/tutor/tema_'+n+'.json como índice, content/lecciones/tema_'+n+'.md y content/contenido/tema_'+n+'.json como fuentes. Identificadores sugeridos, sin repetir los ya vistos salvo refuerzo: '+ids.slice(0,30).join(', ')+'.',
    'Explica por voz paso a paso, admite interrupciones y aclara las siglas. Prioriza históricas vigentes. Conserva contexto, opciones y orden. Distingue literal, reformulación y práctica. Una pregunta cada vez. Espera mi respuesta antes de corregir. No des pistas ni reveles la solución por adelantado.',
    'Al pausar guarda en el mismo PROGRESO.md el punto, IDs, ayuda, resultado y pendientes. No publiques registros personales en el repositorio. No uses los controles reservados.'
  ].join('\n\n');
}
