import { SesionVoz } from '../components/SesionVoz';
import { combinada, leerVoz, type EstadoVoz } from '../lib/voz';
import { useEffect } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { datos } from '../lib/datos';
import { useProgreso } from '../lib/progreso';
import { useCarga } from '../lib/useCarga';
import { prioridad, guion, leerRegistro, sinLectura, plan, partesRecientes, type Ficha, type Propuesta, type Lectura } from '../lib/estudio';
import { estimar, type Evidencia } from '../lib/probabilidad';
import { almacenNavegador } from '../lib/cola';
import type { Intento } from '../lib/tipos';

type Resultado={temas:number[];horas:number;test:number;supuesto:number};
type Fila={oep:number;presupuesto:number;frecuencia:Resultado;hora:Resultado;entrenamiento:number[];sinClasificar:number};
const url=(r:Propuesta)=>'/tema/'+r.t.n+'/test?apartado='+encodeURIComponent(r.nombre);
const decimal=(n:number)=>n.toLocaleString('es-ES',{maximumFractionDigits:2});
const tema=(n:number)=>'T'+String(n).padStart(2,'0');
function recuperar<T,>(k:string,def:T):T{
  try{return JSON.parse(almacenNavegador()?.getItem(k)??'null')??def;}catch{return def;}
}
export function Inicio(){
  const {usuario}=useProgreso();
  const [recarga,actualizar]=useState(0);
  const items=useCarga(async()=>{
    const temas=await datos.temas();
    const lista=await Promise.all(temas.map(async t=>({...t,banco:await datos.contenido(t.n)})));
    return lista.filter((f):f is Ficha=>!!f.banco);
  },[recarga]);
  if(!items)return <p className="note">Preparando el catálogo…</p>;
  if(items.length!==34)return <div role="alert" className="panel stack">El catálogo está incompleto. Las recomendaciones quedan en pausa.<button className="btn" onClick={()=>actualizar(recarga+1)}>Reintentar</button></div>;
  return <Panel key={usuario?.nombre} fichas={items} cuenta={usuario?.nombre??''}/>;
}
const esHoy=(ms:number)=>new Date(ms).toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'})===
  new Date().toLocaleDateString('es-ES',{timeZone:'Europe/Madrid'});
function Panel({fichas,cuenta}:{fichas:Ficha[];cuenta:string}){
  const {porPregunta,progreso}=useProgreso();
  const clave='tai:sesion:v1:'+cuenta;
  const [local,setVoz]=useState(()=>recuperar<Lectura>(clave,sinLectura));
  const [tiempos,setTiempos]=useState(()=>recuperar<Record<string,number>>(clave+':tiempos',{}));
  const [aviso,setAviso]=useState('');
  function guardar(k:string,v:unknown){
    try{const a=almacenNavegador();if(!a)throw Error();a.setItem(k,JSON.stringify(v));setAviso('Guardado en este navegador para esta cuenta.');}
    catch{setAviso('El navegador no permite guardar. Los cambios durarán esta sesión.');}
  }
  const [min,setMin]=useState('');
  const [remoto,sincronizar]=useState<EstadoVoz|null>(null);
  const [sinVoz,falloVoz]=useState(false);
  useEffect(()=>{
    let vivo=true;
    leerVoz().then(s=>{
      if(!vivo)return;
      sincronizar(s);
      if(s.plan.actualizado_at && esHoy(s.plan.actualizado_at) && s.plan.minutos)
        setMin(prev=>prev||String(s.plan.minutos));
    }).catch(()=>{if(vivo)falloVoz(true);});
    return ()=>{vivo=false;};
  },[cuenta]);
  const voz=useMemo(()=>combinada(local,remoto),[local,remoto]);
  const [cuota,setCuota]=useState(7);
  const [buscar,setBuscar]=useState('');
  const [bloque,setBloque]=useState('');
  const [ordenar,setOrdenar]=useState('prioridad');
  const [texto,setTexto]=useState('');
  const [copia,setCopia]=useState('');
  const [activo,setActivo]=useState('');
  const ranking=useMemo(()=>prioridad(fichas,porPregunta,progreso.intentos,voz,cuota,Date.now(),tiempos),[fichas,porPregunta,progreso.intentos,voz,cuota,tiempos]);
  const sesion=plan(ranking,min?Math.min(480,Math.max(1,Math.floor(+min))):null);
  const controles=partesRecientes(progreso.intentos);
  async function preparar(r:Propuesta,m?:number){
    const ids=[...r.ids].sort((a,b)=>{
      const orden=(id:string)=>voz.repetir.includes(id)?0:porPregunta.get(id)?.ultima===0?1:!voz.vistos.includes(id)&&!porPregunta.has(id)?2:3;
      return orden(a)-orden(b);
    });
    const s=guion(r.t,r.nombre,ids,m);
    setTexto(s);setCopia('');
    try{await navigator.clipboard.writeText(s);setCopia('Guion copiado. Pégalo en el proyecto TAI para orientar la sesión.');}
    catch{setCopia('Selecciona el guion para copiarlo.');}
    document.getElementById('tutor')?.scrollIntoView({block:'start'});
  }
  async function cargar(f:File){
    try{
      if(f.size>2000000)throw Error('Elige un registro de menos de 2 MB.');
      const v=leerRegistro(await f.text(),fichas);
      setVoz(v);guardar(clave,v);
    }catch(e){setAviso(e instanceof Error?e.message:'No se pudo leer el archivo.');}
  }
  const foco=ranking.find(r=>r.t.n===voz.tema&&voz.punto.toLocaleLowerCase('es').includes(r.nombre.toLocaleLowerCase('es')));
  const grupos=fichas.map(t=>{
    const filas=ranking.filter(r=>r.t.n===t.n);
    const total=(k:'total'|'reales'|'seguras'|'estrictas')=>filas.reduce((a,r)=>a+r.s[k],0);
    return {t,filas,total,valor:filas[0]?.valor??0};
  }).filter(({t,filas})=>(!bloque||bloque===t.bloque)&&[t.titulo,t.boe,tema(t.n),...filas.map(r=>r.nombre)].join(' ').toLowerCase().includes(buscar.trim().toLowerCase()))
    .sort((a,b)=>ordenar==='prioridad'?b.valor-a.valor:ordenar==='boe'?a.t.boe!.localeCompare(b.t.boe!,'es',{numeric:true}):a.t.n-b.t.n);
  return <div className="stack">
    <div><div className="ta-etiqueta">Ingreso libre · Itinerario II + III</div><h1>Tu próxima sesión</h1>
    <p className="lead">Continúa la lectura en el proyecto TAI o elige un apartado para practicar. Puedes empezar sin fijar una duración.</p></div>
    {remoto&&<SesionVoz estado={remoto} cuenta={cuenta} fichas={fichas} minutos={min} actualizar={sincronizar}/>}
    {sinVoz&&<p role="status">No se ha podido cargar el registro de voz de tu cuenta. Puedes seguir practicando.</p>}
    {remoto?.plan.actualizado_at&&esHoy(remoto.plan.actualizado_at)&&remoto.plan.tareas.length>0&&
      <div className="row">Plan de hoy {remoto.plan.tareas.map((a,i)=><Link key={i} to={'/tema/'+a.tema}>Tema {a.tema}{a.minutos?' · '+a.minutos+' min':''}</Link>)}</div>}
    {voz.tema>0&&!remoto?.cursor&&<div className="panel stack"><span className="ta-etiqueta">Continuar en el proyecto TAI · {tema(voz.tema)}</span><b>{voz.punto}</b>
      <div className="row">{foco&&<><button className="btn" onClick={()=>preparar(foco,min?Math.min(480,Math.max(1,Math.floor(+min))):undefined)}>Continuar por voz</button><Link className="btn ghost" to={url(foco)}>Test de {foco.nombre}</Link></>}
      <Link to={'/tema/'+voz.tema}>Abrir lección</Link></div></div>}
    <div className="panel sesion-ta">
      <div className="panel-ta">
        <label>Minutos disponibles hoy<input type="number" min="1" max="480" placeholder="Sin límite prefijado" value={min} onChange={e=>setMin(e.target.value)}/></label>
        <label>Escenario del supuesto<select value={cuota} onChange={e=>setCuota(+e.target.value)}>{[3,5,7,10,12,15].map(n=><option key={n} value={n}>{n} del II y {20-n} del III</option>)}</select></label>
      </div>
      <span className="meta">El reparto es hipotético. El BOE fija 20 preguntas, sin cuotas por bloque.</span>
      {sesion.map(({fila:r,tiempo},i)=><div className="fila" key={r.clave}>
        <div><span className="orden">{i+1} · {tema(r.t.n)} · {tiempo} min {tiempo<r.minutos&&'· parcial'}</span>
        <b>{r.nombre}</b>{r.t.titulo}<small>{r.motivo} · {r.s.reales} históricas · {r.s.seguras} retenidas de {r.s.total}</small></div>
        <div className="row"><button className="btn ghost" onClick={()=>preparar(r,min?tiempo:undefined)}>Para ChatGPT</button><Link className="btn" to={url(r)}>Hacer test</Link></div>
      </div>)}
      <details><summary>Cómo se calcula la prioridad</summary>
      <p>El índice reparte el peso estimado de cada tema entre sus apartados según preguntas ordinarias literales cotejadas con clave definitiva desde la OEP 2022. Para incluir novedades sin historial se añaden dos observaciones por tema y parte, repartidas en proporción al número de preguntas vigentes del apartado. El desglose histórico distingue las extraordinarias. La hipótesis de reparto cambia el peso del supuesto. Los errores, los blancos y las dudas de voz elevan la prioridad. Los controles inéditos refuerzan la parte con menos margen frente a objetivos de entrenamiento de 40 y 13 netas.</p>
      <p>Se divide por el tiempo de estudio estimado, que puedes ajustar en cada apartado. El índice sirve para ordenar. No equivale a puntos garantizados. Una pregunta se considera retenida tras dos aciertos seguidos separados por al menos 24 horas, con el último dentro de 30 días. Es una señal de memoria, no una prueba de dominio de todo el apartado.</p></details>
    </div>
    <div id="tutor" className="panel stack profe-ta"><h2>Estudiar por voz con ChatGPT</h2>
      <p className="note">En el proyecto TAI puedes decir «Continuemos estudiando». El profesor retoma el registro privado. Para elegir otro apartado usa «Para ChatGPT». La web no necesita acceso a tu micrófono.</p>
      {texto&&<div><p role="status">{copia}</p><textarea aria-label="Guion de estudio" readOnly value={texto} onFocus={e=>e.target.select()}/></div>}
      {voz.tema>0&&<div className="ta-clave"><b>{tema(voz.tema)} · {voz.titulo}</b><p>{local.vistos.length} revisadas en voz · {local.repetir.length} para comprobar sin ayuda</p>
        <div className="row"><Link className="btn" to={'/tema/'+voz.tema+'/test'}>Test del tema</Link><button className="btn ghost" onClick={()=>{setVoz(sinLectura);guardar(clave,sinLectura)}}>Quitar referencia local</button></div></div>}
      <details><summary>Traer el punto de lectura desde PROGRESO.md</summary><p>Opcional. Se leen el próximo punto y los identificadores de las tablas de intentos del tema activo. Las filas con señales de duda o ayuda se proponen para repetir. No se asignan aciertos ni errores. El texto completo no se guarda ni se envía al servidor. En un equipo compartido quita la referencia al acabar.</p>
      <input type="file" accept=".md,text/markdown" aria-label="Cargar PROGRESO.md" onChange={e=>{const f=e.target.files?.[0];if(f)void cargar(f);e.target.value=''}}/></details>
      <span role="status">{aviso}</span>
    </div>
    <Medicion controles={controles}/>
    <div className="row"><h2>Temario · {grupos.length} de 34</h2></div>
    <div className="config-ta">
      <label>Buscar<input type="search" value={buscar} onChange={e=>setBuscar(e.target.value)} placeholder="Tema o apartado"/></label>
      <label>Bloque<select value={bloque} onChange={e=>setBloque(e.target.value)}><option value="">Todos</option>{['I','II','III','IV'].map(b=><option key={b}>{b}</option>)}</select></label>
      <label>Orden<select value={ordenar} onChange={e=>setOrdenar(e.target.value)}><option value="prioridad">Mejor apartado primero</option><option value="boe">Programa del BOE</option><option value="tema">Número interno</option></select></label>
    </div>
    <p className="note">Cada fila cuenta preguntas dentro de su tema. Las referencias compartidas entre temas constituyen una sola pregunta en tu historial. Las cifras de test y supuesto por apartado excluyen reservas, ejercicios propios y claves sin confirmar.</p>
    {grupos.map(({t,filas,total})=><section className="panel sesion-ta" key={t.n}>
      <div className="fila" style={{border:0,padding:0}}><div><span className="ta-etiqueta">{tema(t.n)} · {t.boe} {t.sintesis?'· Síntesis':''}</span>
      <b><Link to={'/tema/'+t.n}>{t.titulo}</Link></b><small>{total('reales')} históricas · {total('estrictas')} literales cotejadas con clave definitiva · {total('seguras')} de {total('total')} retenidas</small></div>
      <Link className="btn ghost" to={'/tema/'+t.n+'/test'}>Test del tema</Link></div>
      <details open={activo===String(t.n)} onToggle={e=>{if(e.target!==e.currentTarget)return;if(e.currentTarget.open)setActivo(String(t.n));else if(activo===String(t.n))setActivo('')}}>
        <summary>{filas.length} apartados · {filas[0]?.nombre} primero</summary>
        {filas.map(r=><div key={r.clave} className="fila">
          <div><b>{r.nombre}</b><small>Índice {decimal(r.valor)} · {r.s.test} test y {r.s.sup} supuesto III desde OEP 2022 · {r.s.reservas} reservas históricas</small>
          <small>{r.s.reales} históricas vigentes · {r.s.leidas} vistas en voz · {r.s.aciertos}/{r.s.primeros} aciertos iniciales con letra · {r.s.fallos} fallos o blancos · {r.s.seguras} retenidas</small>
          {r.s.serie.length>0&&<details><summary>Histórico por convocatoria</summary>
          {r.s.serie.map(([o,g])=><small key={o}>OEP {o} · {g.test} test · {g.supuesto} supuesto · {g.reserva} reservas · {g.otras} sin cotejo literal definitivo</small>)}
          <small>Preguntas vigentes. Las reservas se cuentan aparte, cualquiera que sea su clave.</small></details>}</div>
          <div className="row"><label>Min <input key={r.minutos} type="number" min={5} max={1440} aria-label={'Minutos para '+r.nombre} defaultValue={r.minutos} onBlur={e=>{const v=+e.target.value;if(v>=5&&v<=1440&&Number.isInteger(v)&&r.minutos!==v){const s={...tiempos,[r.clave]:v};setTiempos(s);guardar(clave+':tiempos',s);}else e.target.value=String(r.minutos)}}/></label><button className="btn ghost" onClick={()=>preparar(r)}>Para ChatGPT</button><Link className="btn" to={url(r)}>Test</Link></div>
        </div>)}
      </details>
    </section>)}
    {!grupos.length&&<p>No hay resultados para esta búsqueda.</p>}
  </div>;
}
function Medicion({controles}:{controles:Intento[]}){
  const [horas,setHoras]=useState(44);
  const datosMedicion=useCarga(async()=>{
    const leer=async<T,>(ruta:string):Promise<T|null>=>{
      try{const r=await fetch('/data/'+ruta,{credentials:'same-origin'});return r.ok?await r.json():null;}catch{return null;}
    };
    return {filas:await leer<Fila[]>('retrospectiva.json'),evidencia:await leer<Evidencia>('calibracion.json')};
  },[]);
  const ultimo=controles.at(-1);
  const estimacion=ultimo?estimar(datosMedicion?.evidencia??null,ultimo.notas.ej1.neta??NaN,ultimo.notas.b23.neta??NaN):null;
  return <section className="panel sesion-ta">
    <div className="fila" style={{border:0,padding:0}}><div><h2>Preparación para el examen</h2><small>Solo primeros controles completos de 120 minutos. Una repetición no mejora el diagnóstico.</small></div>
    <Link className="btn ghost" to="/examenes">Ver exámenes</Link></div>
    {ultimo?<div className="stats">{['ej1','b23'].map(k=><div key={k} className="stat"><b>{decimal(ultimo.notas[k].neta??0)} / {ultimo.notas[k].n}</b><span>{k==='ej1'?'Test':'Supuesto II + III'} · netas</span></div>)}</div>:<p className="note">Aún no hay controles completos sin exposición previa.</p>}
    {estimacion?<p>Estimación de superación en el grupo comparable · {decimal(100*estimacion.p)} % (intervalo de Wilson al 95 % de {decimal(estimacion.inferior*100)} a {decimal(estimacion.superior*100)} %, n = {estimacion.n}). Validación · {estimacion.fuente}. No implica adjudicación.</p>:<p className="meta">Probabilidad de superar las dos partes pendiente de validación con resultados reales de convocatorias comparables. Los resultados de práctica no predicen una plaza.</p>}
    <details><summary>Comparar estrategias en exámenes anteriores</summary>
      <p>En cada fila se ordenan los temas con exámenes ordinarios anteriores al indicado. Se compara frecuencia ponderada por parte y frecuencia por hora, usando el mismo presupuesto de primera vuelta. Las horas son un escenario de comparación, no un compromiso semanal.</p>
      <label>Presupuesto <select value={horas} onChange={e=>setHoras(+e.target.value)}>{[20,44,80].map(h=><option key={h} value={h}>{h} h</option>)}</select></label>
      <div className="ta-resultados"><table><thead><tr><th>OEP</th><th>Por frecuencia</th><th>Por hora</th></tr></thead><tbody>
      {datosMedicion?.filas?.filter(f=>f.presupuesto===horas).map(f=><tr key={f.oep}><th>{f.oep}</th>{[f.frecuencia,f.hora].map((c,i)=><td key={i}><b>{c.test}/80 · {c.supuesto}/20</b><details><summary>{c.horas} h</summary>{c.temas.map(tema).join(', ')}<p>Datos hasta OEP {f.entrenamiento.at(-1)}. Sin clasificar en test · {f.sinClasificar}.</p></details></td>)}</tr>)}
      </tbody></table></div>
      {!datosMedicion?.filas&&<p>No se ha podido leer el informe.</p>}
      <p className="note">Se cuentan preguntas cubiertas en test y supuesto III antiguo, aplicando anulaciones y reservas. La clasificación y los costes de los temas son actuales. El análisis compara dos reglas generales. No mide aprendizaje personal, ni valida el nuevo reparto II + III.</p>
    </details>
  </section>;
}
