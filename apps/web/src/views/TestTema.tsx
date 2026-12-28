import { useEffect, useMemo, useRef, useState } from 'react';
import { Pregunta } from '../components/Pregunta';
import { SesionPractica } from '../components/Sesiones';
import { useProgreso } from '../lib/progreso';
import { apartado, aptas, estadistica, estricta, retenida } from '../lib/estudio';
import { desdeTema, esDeSupuesto, idProgreso } from '../lib/datos';
import { evaluable } from '../lib/repaso';
import { barajar } from '../lib/useCarga';
import { nuevoId } from '../lib/cola';
import type { ContenidoTema, Letra, PreguntaTema, PreguntaVista } from '../lib/tipos';

const TIPOS = ['Todas','Históricas','Literal con plantilla definitiva cotejada','Nuevas','Variantes','Supuestos','Mixto'] as const;
type Tipo=typeof TIPOS[number];
const cumple=(p:PreguntaTema,t:Tipo)=>t==='Históricas'?p.tipo==='historica':t===TIPOS[2]?estricta(p):t==='Nuevas'?p.tipo==='nueva':t==='Variantes'?p.tipo==='variante':t==='Supuestos'?esDeSupuesto(p):true;

type Borrador={lote:string;orden:string[];i:number;inicio:number;resp:Record<string,Letra>;conf:Record<string,Seguridad>;dudas:Record<string,boolean>};
function recuperar(clave:string,lista:PreguntaTema[]){
  try {
    const d:Borrador=JSON.parse(sessionStorage.getItem(clave)??'null');
    const ids=new Set(lista.map(idProgreso));
    if(!d||!d.lote||!d.inicio||!d.resp||!d.conf||!d.dudas||!Number.isInteger(d.i)||d.i<0||!Array.isArray(d.orden)||d.i>=d.orden.length||
      d.orden.length!==new Set(d.orden).size||d.orden.some(id=>!ids.has(id)))return null;
    return d;
  }catch{return null;}
}
function retirar(clave:string){
  try{sessionStorage.removeItem(clave);}catch{/* Almacenamiento local desactivado. */}
}

export function TestTema({c}:{c:ContenidoTema}){
  const {porPregunta,usuario,progreso}=useProgreso();
  const clave='tai:test-final:2026.12.28:'+usuario?.nombre+':'+c.tema;
  const ultimos=progreso.intentos.filter(r=>r.examen_id==='Tema_'+c.tema&&r.notas?.test).slice(0,5);
  const dudasPrevias=new Set<string>();
  for (const r of ultimos){
    const t=r.notas.test as typeof r.notas.test & Partial<Pick<Borrador,'conf'|'dudas'>> & {confianza?:Borrador['conf']};
    for(const [id,duda] of Object.entries(t.dudas??{}))if(duda)dudasPrevias.add(id);
    for(const [id,seg] of Object.entries(t.confianza??{}))if(seg&&seg!=='Segura')dudasPrevias.add(id);
  }
  const parametros=new URLSearchParams(location.search);
  const [tipo,setTipo]=useState<Tipo>(()=>aptas(c).some(q=>q.tipo==='historica'&&(!parametros.get('apartado')||apartado(q)===parametros.get('apartado')))?'Históricas':'Mixto');
  const [ep,setEp]=useState(parametros.get('apartado')??'');
  const [estado,setEstado]=useState('Todas');
  const [n,setN]=useState(20);
  const [inmediata,setInmediata]=useState(false);
  const [sesion,setSesion]=useState<PreguntaVista[]|null>(null);
  const [sinDudosas,setSinDudosas]=useState(false);
  const vigentes=useMemo(()=>aptas(c),[c]);
  const [borrador,setBorrador]=useState(()=>recuperar(clave,vigentes));
  const [retomar,setRetomar]=useState(false);
  function limpiar(){retirar(clave);setRetomar(false);setBorrador(null);setSesion(null);}
  const epigrafes=[...new Set(vigentes.map(apartado))];
  const base=vigentes.filter(q=>!ep||ep===apartado(q));
  const stats=estadistica(base,porPregunta);
  const candidatas=base.filter(q=>{
    const registro=porPregunta.get(idProgreso(q));
    if(!cumple(q,tipo)||(sinDudosas&&q.clave==='claude-dudosa'))return false;
    return estado==='Todas'||(estado==='Dudas recientes'&&dudasPrevias.has(idProgreso(q)))||(estado==='Sin intentar'&&!registro)||(estado==='Falladas o en blanco'&&registro?.ultima===0)||(estado==='Por confirmar'&&!retenida(registro));
  });
  const anexo=c.preguntas.filter(q=>q.tipo==='historica'&&!evaluable(q)&&(!ep||ep===apartado(q)));
  function empezar(){
    if(!inmediata&&borrador){
      if(!confirm('¿Descartar el test sin terminar de este tema y comenzar uno nuevo?'))return;
      limpiar();
    }
    const lista=barajar(candidatas);
    if(tipo==='Mixto'){
      const grupos=['historica','nueva','variante'].map(t=>lista.filter(q=>q.tipo===t));
      lista.length=0;
      while(grupos.some(g=>g.length))for(const g of grupos)if(g.length)lista.push(g.pop()!);
    }
    setSesion(lista.slice(0,n||undefined).map(q=>desdeTema(q,c.tema)));
  }
  if(sesion)return inmediata?<SesionPractica preguntas={sesion} onFin={()=>setSesion(null)}/>:<Diferido preguntas={sesion} clave={clave} inicial={retomar?borrador:null} cerrar={limpiar} />;
  return <section className="panel stack">
    <h2>Configura tu test</h2>
    {borrador&&<div className="row"><button className="btn" onClick={()=>{
      const mapa=new Map(vigentes.map(p=>[idProgreso(p),p]));
      setInmediata(false);setRetomar(true);setSesion(borrador.orden.map(id=>desdeTema(mapa.get(id)!,c.tema)));
    }}>Reanudar test · {Object.keys(borrador.resp).length} de {borrador.orden.length}</button>
    <button className="btn ghost" onClick={()=>{if(confirm('¿Borrar las respuestas pendientes de este tema?'))limpiar()}}>Descartar</button></div>}
    {ultimos.length>0&&<details><summary>Últimos tests con corrección final · Tema {c.tema}</summary>
      {ultimos.map(r=><p key={r.id}>{new Date(r.ts).toLocaleString('es-ES')} · {r.notas.test.a} aciertos · {r.notas.test.e} errores · {r.notas.test.b} blancos · {r.notas.test.neta} netas de {r.notas.test.n}</p>)}
      <p className="note">«Dudas recientes» reúne las preguntas marcadas y las que contestaste con inseguridad en estos cinco últimos tests.</p>
    </details>}
    <div className="config-ta">
      <label>Apartado<select aria-label="Apartado" value={ep} onChange={e=>setEp(e.target.value)}><option value="">Tema completo</option>{epigrafes.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Preguntas<select aria-label="Preguntas" value={tipo} onChange={e=>setTipo(e.target.value as Tipo)}>{TIPOS.map(x=><option value={x} key={x}>{x} · {base.filter(q=>cumple(q,x)).length}</option>)}</select></label>
      <label>Historial<select aria-label="Historial" value={estado} onChange={e=>setEstado(e.target.value)}>{['Todas','Sin intentar','Falladas o en blanco','Dudas recientes','Por confirmar'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Cantidad<select aria-label="Cantidad" value={n} onChange={e=>setN(+e.target.value)}>{[5,10,20,40,80,0].map(x=><option key={x} value={x}>{x||'Todas'}</option>)}</select></label>
      <label>Corrección<select aria-label="Corrección" value={Number(inmediata)} onChange={e=>setInmediata(e.target.value==='1')}><option value={0}>Al final</option><option value={1}>Pregunta a pregunta</option></select></label>
    </div>
    <label className="chk"><input type="checkbox" checked={sinDudosas} onChange={e=>setSinDudosas(e.target.checked)}/> Excluir claves marcadas como dudosas</label>
    <p className="note">{stats.reales} históricas vigentes · {stats.estrictas} literales cotejadas con clave definitiva · {stats.reservas} reservas. El modo mixto alterna históricas, nuevas y variantes disponibles.</p>
    <div className="row"><button className="btn" disabled={!candidatas.length} onClick={empezar}>Empezar · {Math.min(n||Infinity,candidatas.length)} de {candidatas.length}</button>
    <button className="btn ghost" onClick={()=>{setTipo('Históricas');setEstado('Todas');setN(0);setSinDudosas(false);setInmediata(false)}}>Preparar todas las históricas</button></div>
    {!candidatas.length&&<p role="status">No hay preguntas con estos filtros. Prueba otro apartado o cambia el tipo.</p>}
    {!!anexo.length&&<details><summary>Archivo fuera de nota · {anexo.length} anuladas u obsoletas</summary>{anexo.map(q=><Pregunta key={q.id} q={desdeTema(q,c.tema)} corregida/>)}</details>}
  </section>;
}

type Seguridad='Segura'|'Entre dos'|'Descarte'|'Azar'|'Con ayuda';
function Diferido({preguntas,cerrar,inicial,clave}:{preguntas:PreguntaVista[];cerrar:()=>void;inicial:Borrador|null;clave:string}){
  const {registrar,guardarIntento}=useProgreso();
  const [i,setI]=useState(inicial?.i??0),[fin,setFin]=useState(false);
  const [sinGuardado,setSinGuardado]=useState(false);
  const lote=useRef(inicial?.lote??nuevoId()),inicio=useRef(inicial?.inicio??Date.now()),enviado=useRef(false);
  const [resp,setResp]=useState<Record<string,Letra>>(inicial?.resp??{});
  const [dudas,setDudas]=useState<Record<string,boolean>>(inicial?.dudas??{});
  const [conf,setConf]=useState<Record<string,Seguridad>>(inicial?.conf??{});
  useEffect(()=>{
    if(fin||enviado.current)return;
    const d:Borrador={lote:lote.current,inicio:inicio.current,i,resp,dudas,conf,orden:preguntas.map(p=>p.id)};
    try{sessionStorage.setItem(clave,JSON.stringify(d));}catch{setSinGuardado(true);}
  },[i,resp,dudas,conf,preguntas,clave,fin]);
  const [filtro,setFiltro]=useState('Todas');
  const [aviso,setAviso]=useState('');
  const q=preguntas[i];
  const blancas=preguntas.filter(p=>!resp[p.id]).length;
  const bien=preguntas.filter(p=>resp[p.id]===p.ok).length;
  const mal=preguntas.length-blancas-bien;
  const neta=Math.round((bien-mal/3)*100)/100;
  const dudosa=(p:PreguntaVista)=>dudas[p.id]||!!conf[p.id]&&conf[p.id]!=='Segura';
  function corregir(){
    if(enviado.current)return;
    enviado.current=true;setFin(true);retirar(clave);
    const ts=Date.now();
    const items=preguntas.map(p=>({q:p,elegida:resp[p.id]??null}));
    // Los aciertos con ayuda o por azar no certifican dominio. Su letra y contexto se conservan en el intento.
    const autonomas=items.filter(x=>!['Con ayuda','Azar'].includes(conf[x.q.id]));
    for(let k=0;k<autonomas.length;k+=400)registrar(autonomas.slice(k,k+400),'test-final','practica',lote.current,ts);
    const resumen={a:bien,e:mal,b:blancas,n:preguntas.length,nota:Math.max(0,neta*50/preguntas.length),neta,version:'tema-v1',confianza:conf,dudas,orden:preguntas.map(p=>p.id)};
    void guardarIntento({examen_id:'Tema_'+q.tema,partes:['test'],notas:{test:resumen},respuestas:resp,segundos:Math.round((ts-inicio.current)/1000),modo:'practica',limite:null,cliente_id:lote.current,ts}).then(estado=>setAviso(estado==='ok'?'Intento guardado':estado==='pendiente'?'Guardado pendiente':'No se pudo guardar el intento'));
  }
  if(fin)return <div className="stack">
    <div className="panel stack"><h2>Resultado del test</h2><p>{bien} aciertos · {mal} errores · {blancas} blancos · <b>{neta} netas de {preguntas.length}</b></p>
    <p className="note">Práctica · {aviso}. Los aciertos por azar o con ayuda quedan fuera del cálculo de retención. {preguntas.filter(p=>p.clave!=='oficial').length} preguntas sin clave oficial definitiva.</p>
    <div className="row">{['Todas','Errores','Blancos','Dudas'].map(k=><button key={k} className={filtro===k?'btn':'btn ghost'} onClick={()=>setFiltro(k)}>{k}</button>)}<button className="btn ghost" onClick={cerrar}>Otro test</button></div>
    <button className="btn ghost" onClick={()=>{
      const fallos=preguntas.filter(p=>resp[p.id]!==p.ok||dudosa(p));
      const blob=new Blob(['# Sesión de refuerzo TAI · Tema '+q.tema+'\n\nRetomar en el proyecto TAI. Explica las dudas de una en una y pregunta sin adelantar soluciones. Este listado de práctica no sustituye PROGRESO.md.\n\n'+fallos.map(p=>'- '+p.id+' · '+(!resp[p.id]?'blanco':p.ok===resp[p.id]?'duda':'error')+' · '+(conf[p.id]??'sin seguridad declarada')).join('\n')],{type:'text/markdown'});
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Refuerzo-TAI-'+q.tema+'.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }}>Descargar errores y dudas para ChatGPT</button></div>
    {preguntas.map((p,j)=>filtro==='Todas'||(filtro==='Dudas'&&dudosa(p))||(filtro==='Errores'&&resp[p.id]&&resp[p.id]!==p.ok)||(filtro==='Blancos'&&!resp[p.id])?
      <Pregunta key={p.id} q={p} corregida elegida={resp[p.id]} cabecera={'Pregunta '+(j+1)+' · '+(conf[p.id]??'')}/>:null)}
  </div>;
  return <div className="stack">
    <div className="row"><b>{i+1} / {preguntas.length}</b><span>{blancas} en blanco</span><button className="btn ghost" onClick={()=>{if(confirm('¿Salir sin corregir este test? Se perderán las respuestas del test en curso.'))cerrar()}}>Salir</button></div>
    <span className="meta">{sinGuardado?'Sin autoguardado. Evita recargar la página.':'Puedes volver al test en esta misma pestaña mientras permanezca abierta.'}</span>
    <Pregunta q={q} key={q.id} elegida={resp[q.id]} corregida={false} onElegir={l=>setResp({...resp,[q.id]:l})}/>
    <div className="row">
      <button className="btn ghost" onClick={()=>{const r={...resp};delete r[q.id];setResp(r);const s={...conf};delete s[q.id];setConf(s)}}>Dejar en blanco</button>
      <label className="chk"><input type="checkbox" checked={!!dudas[q.id]} onChange={()=>setDudas({...dudas,[q.id]:!dudas[q.id]})}/> Revisar</label>
      <label className="chk">Seguridad<select aria-label="Seguridad" disabled={!resp[q.id]} value={conf[q.id]??''} onChange={e=>setConf({...conf,[q.id]:e.target.value as Seguridad})}><option value="">Sin indicar</option>{['Segura','Entre dos','Descarte','Azar','Con ayuda'].map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    <div className="row"><button className="btn ghost" disabled={!i} onClick={()=>setI(i-1)}>Anterior</button><button className="btn" disabled={i+1===preguntas.length} onClick={()=>setI(i+1)}>Siguiente</button>
    <button className="btn ghost" onClick={()=>{if(!blancas||confirm('Quedan '+blancas+' en blanco. ¿Corregir ahora?'))corregir()}}>Corregir</button></div>
    <div className="mapa-ta">{preguntas.map((p,j)=><button type="button" className={i===j?'actual':dudosa(p)?'duda':resp[p.id]?'hecha':''} key={p.id} onClick={()=>setI(j)}>{j+1}{dudosa(p)?' ·?':''}</button>)}</div>
  </div>;
}
