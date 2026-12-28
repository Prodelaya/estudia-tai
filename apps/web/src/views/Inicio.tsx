import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { datos } from '../lib/datos';
import { useProgreso } from '../lib/progreso';
import { useCarga } from '../lib/useCarga';
import { prioridad, coincideTema, plan, partesRecientes, type Ficha, type Propuesta } from '../lib/estudio';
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
function CabeceraRecursos(){
  return (
    <div className="cabecera-recursos">
      <div>
        <div className="ta-etiqueta">Ingreso libre · Itinerario II + III</div>
        <h1>Temario y tests</h1>
        <p className="lead">Lee las lecciones, consulta preguntas explicadas o practica por tema y apartado.</p>
      </div>
      <div className="row">
        <Link className="btn ghost" to="/examenes?tipo=historicos">Exámenes históricos</Link>
        <Link className="btn" to="/examenes?tipo=simulacros">Simulacros</Link>
      </div>
    </div>
  );
}

function EnlacesTema({n}:{n:number}){
  return (
      <div className="row enlaces-tema">
        <Link className="btn ghost" to={'/tema/'+n}>Lección</Link>
        <Link className="btn ghost" to={'/tema/'+n+'/preguntas'}>Preguntas</Link>
        <Link className="btn" to={'/tema/'+n+'/test'}>Test del tema</Link>
      </div>
  );
}

export function Inicio(){
  const {usuario}=useProgreso();
  const [recarga,actualizar]=useState(0);
  const items=useCarga(async()=>{
    const temas=await datos.temas();
    const lista=await Promise.all(temas.map(async t=>({...t,banco:await datos.contenido(t.n)})));
    return {lista,fichas:lista.filter((f):f is Ficha=>!!f.banco)};
  },[recarga]);
  if(!items)return <div className="stack"><CabeceraRecursos/><p className="note">Preparando el catálogo…</p></div>;
  if(items.fichas.length!==34||items.lista.length!==34)return (
    <div className="stack">
      <CabeceraRecursos/>
      <div role="alert" className="panel stack">
        El catálogo está incompleto. Puedes abrir los recursos disponibles mientras se recuperan las recomendaciones.
        <div><button className="btn ghost" onClick={()=>actualizar(recarga+1)}>Reintentar</button></div>
      </div>
      {items.lista.map(t=><section className="panel sesion-ta ficha-tema" key={t.n}>
        <div className="fila" style={{border:0,padding:0}}>
          <div><span className="ta-etiqueta">{tema(t.n)} · {t.boe}</span>
            <b><Link to={'/tema/'+t.n}>{t.titulo}</Link></b>
            {!t.banco&&<small>Banco sin cargar. Puedes abrir la lección o reintentar la descarga.</small>}
          </div>
          {t.banco?<EnlacesTema n={t.n}/>:<Link className="btn ghost" to={'/tema/'+t.n}>Lección</Link>}
        </div>
      </section>)}
    </div>
  );
  return <Panel key={usuario?.nombre} fichas={items.fichas} cuenta={usuario?.nombre??''}/>;
}
function Panel({fichas,cuenta}:{fichas:Ficha[];cuenta:string}){
  const {porPregunta,progreso}=useProgreso();
  const clave='tai:sesion:v1:'+cuenta;
  const [tiempos,setTiempos]=useState(()=>recuperar<Record<string,number>>(clave+':tiempos',{}));
  const [aviso,setAviso]=useState('');
  function guardar(k:string,v:unknown){
    try{const a=almacenNavegador();if(!a)throw Error();a.setItem(k,JSON.stringify(v));setAviso('Guardado en este navegador para esta cuenta.');}
    catch{setAviso('El navegador no permite guardar. Los cambios durarán esta sesión.');}
  }
  const [min,setMin]=useState('');
  const [cuota,setCuota]=useState(7);
  const [buscar,setBuscar]=useState('');
  const [bloque,setBloque]=useState('');
  const [ordenar,setOrdenar]=useState('prioridad');
  const [activo,setActivo]=useState('');
  const ranking=useMemo(()=>prioridad(fichas,porPregunta,progreso.intentos,cuota,Date.now(),tiempos),[fichas,porPregunta,progreso.intentos,cuota,tiempos]);
  const sesion=plan(ranking,min?Math.min(480,Math.max(1,Math.floor(+min))):null);
  const controles=partesRecientes(progreso.intentos);
  const grupos=fichas.map(t=>{
    const filas=ranking.filter(r=>r.t.n===t.n);
    const total=(k:'total'|'reales'|'seguras'|'estrictas')=>filas.reduce((a,r)=>a+r.s[k],0);
    return {t,filas,total,valor:filas[0]?.valor??0};
  }).filter(({t,filas})=>(!bloque||bloque===t.bloque)&&coincideTema(t,filas.map(r=>r.nombre),buscar))
    .sort((a,b)=>ordenar==='prioridad'?b.valor-a.valor:ordenar==='boe'?a.t.boe!.localeCompare(b.t.boe!,'es',{numeric:true}):a.t.n-b.t.n);
  return <div className="stack">
    <CabeceraRecursos/>
    <div className="atajos-practica">
      <details>
        <summary>Qué practicar hoy</summary>
        <div className="sesion-ta">
          <div className="panel-ta">
            <label>Minutos disponibles hoy<input type="number" min="1" max="480" placeholder="Sin límite prefijado" value={min} onChange={e=>setMin(e.target.value)}/></label>
            <label>Escenario del supuesto<select value={cuota} onChange={e=>setCuota(+e.target.value)}>{[3,5,7,10,12,15].map(n=><option key={n} value={n}>{n} del II y {20-n} del III</option>)}</select></label>
          </div>
          <span className="meta">El reparto es hipotético. El BOE fija 20 preguntas, sin cuotas por bloque.</span>
          {sesion.map(({fila:r,tiempo},i)=><div className="fila" key={r.clave}>
            <div><span className="orden">{i+1} · {tema(r.t.n)} · {tiempo} min {tiempo<r.minutos&&'· parcial'}</span>
            <b>{r.nombre}</b>{r.t.titulo}<small>{r.motivo} · {r.s.reales} históricas · {r.s.seguras} retenidas de {r.s.total}</small></div>
            <div className="row"><Link className="btn ghost" to={'/tema/'+r.t.n+'/preguntas?apartado='+encodeURIComponent(r.nombre)}>Ver preguntas</Link><Link className="btn" to={url(r)}>Hacer test</Link></div>
          </div>)}
          <details><summary>Cómo se calcula la prioridad</summary>
          <p>El índice reparte el peso estimado de cada tema entre sus apartados según preguntas ordinarias literales cotejadas con clave definitiva desde la OEP 2022. Para incluir novedades sin historial se añaden dos observaciones por tema y parte, repartidas en proporción al número de preguntas vigentes del apartado. El desglose histórico distingue las extraordinarias. La hipótesis de reparto cambia el peso del supuesto. Los fallos y los blancos de los tests y exámenes elevan la prioridad. Los controles inéditos refuerzan la parte con menos margen frente a objetivos de entrenamiento de 40 y 13 netas.</p>
          <p>Se divide por el tiempo de estudio estimado, que puedes ajustar en cada apartado. El índice sirve para ordenar. No equivale a puntos garantizados. Una pregunta se considera retenida tras dos aciertos seguidos separados por al menos 24 horas, con el último dentro de 30 días. Es una señal de memoria, no una prueba de dominio de todo el apartado.</p></details>
        </div>
      </details>
      <details>
        <summary>Resultados y estrategias</summary>
        <Medicion controles={controles}/>
      </details>
    </div>
    <div className="config-ta">
      <label>Buscar tema o apartado<input type="search" value={buscar} onChange={e=>setBuscar(e.target.value)} placeholder="Ej. 21, HTML o redes"/></label>
      <label>Bloque<select value={bloque} onChange={e=>setBloque(e.target.value)}><option value="">Todos</option>{['I','II','III','IV'].map(b=><option key={b}>{b}</option>)}</select></label>
      <label>Orden<select value={ordenar} onChange={e=>setOrdenar(e.target.value)}><option value="prioridad">Mejor apartado primero</option><option value="boe">Programa del BOE</option><option value="tema">Número interno</option></select></label>
    </div>
    <div className="row recuento">
      <span className="ta-etiqueta" role="status">{grupos.length} de {fichas.length} temas</span>
      {(buscar||bloque)&&<button className="btn ghost" onClick={()=>{setBuscar('');setBloque('');}}>Limpiar filtros</button>}
      {aviso&&<span role="status">{aviso}</span>}
    </div>
    {grupos.map(({t,filas,total})=><section className="panel sesion-ta ficha-tema" key={t.n}>
      <div className="fila" style={{border:0,padding:0}}><div><span className="ta-etiqueta">{tema(t.n)} · {t.boe} {t.sintesis?'· Síntesis':''}</span>
      <b><Link to={'/tema/'+t.n}>{t.titulo}</Link></b><small>{total('reales')} históricas · {total('estrictas')} literales cotejadas con clave definitiva · {total('seguras')} de {total('total')} retenidas</small></div>
      <EnlacesTema n={t.n}/></div>
      <details open={activo===String(t.n)} onToggle={e=>{if(e.target!==e.currentTarget)return;if(e.currentTarget.open)setActivo(String(t.n));else if(activo===String(t.n))setActivo('')}}>
        <summary>Ver apartados y tests · {filas.length}</summary>
        {filas.map(r=><div key={r.clave} className="fila">
          <div><b>{r.nombre}</b><small>Índice {decimal(r.valor)} · {r.s.test} test y {r.s.sup} supuesto III desde OEP 2022 · {r.s.reservas} reservas históricas</small>
          <small>{r.s.reales} históricas vigentes · {r.s.aciertos}/{r.s.primeros} aciertos iniciales con letra · {r.s.fallos} fallos o blancos · {r.s.seguras} retenidas</small>
          {r.s.serie.length>0&&<details><summary>Histórico por convocatoria</summary>
          {r.s.serie.map(([o,g])=><small key={o}>OEP {o} · {g.test} test · {g.supuesto} supuesto · {g.reserva} reservas · {g.otras} sin cotejo literal definitivo</small>)}
          <small>Preguntas vigentes. Las reservas se cuentan aparte, cualquiera que sea su clave.</small></details>}</div>
          <div className="row"><label>Min <input key={r.minutos} type="number" min={5} max={1440} aria-label={'Minutos para '+r.nombre} defaultValue={r.minutos} onBlur={e=>{const v=+e.target.value;if(v>=5&&v<=1440&&Number.isInteger(v)&&r.minutos!==v){const s={...tiempos,[r.clave]:v};setTiempos(s);guardar(clave+':tiempos',s);}else e.target.value=String(r.minutos)}}/></label><Link className="btn ghost" to={'/tema/'+t.n+'/preguntas?apartado='+encodeURIComponent(r.nombre)}>Preguntas</Link><Link className="btn" to={url(r)}>Test</Link></div>
        </div>)}
      </details>
    </section>)}
    {!grupos.length&&<p>No hay resultados para esta búsqueda.</p>}
    <p className="note">Las cifras se refieren a cada tema. Las preguntas compartidas cuentan una sola vez en el historial. Las cifras de test y supuesto por apartado excluyen reservas, ejercicios propios y claves sin confirmar.</p>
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
