import './SesionVoz.css';
import { Contexto } from './Pregunta';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ErrorHttp } from '../lib/api';
import { useCarga } from '../lib/useCarga';
import type { Ficha } from '../lib/estudio';
import type { EstadoVoz } from '../lib/voz';
import { leerVoz } from '../lib/voz';

type Props = {
  estado:EstadoVoz;cuenta:string;fichas:Ficha[];minutos:string;
  actualizar:(s:EstadoVoz)=>void;
};

export function SesionVoz({estado:s,cuenta,fichas,minutos,actualizar}:Props){
  const c=s.cursor, abierta=c?.abierta;
  const activa=s.fase==='activa', pausa=s.fase==='pausada';
  const [mostrar,desplegar]=useState(false);
  const [tema,elegirTema]=useState(c?.tema??fichas[0].n);
  const [apartado,elegirApartado]=useState(c?.apartado??'');
  const [ancla,punto]=useState(c?.ancla??'');
  const [pregunta,elegir]=useState('');
  const [ayuda,pista]=useState(abierta?.ayuda??'');
  const [duda,nota]=useState('');
  const [tiempo,duracion]=useState('');
  const [aviso,avisar]=useState('');
  const [ocupado,esperar]=useState(false);
  const [reintento,guardarReintento]=useState<null|{evento:object;plan:boolean}>(null);
  const [recarga,recargar]=useState(0);
  const datos=useCarga(async()=>mostrar?api.temaVoz(tema).catch(()=>null):undefined,[mostrar,tema,recarga]);
  const t=datos?.tema===tema?datos:undefined;
  const grupo=t?.apartados.find(a=>a.id===apartado)??t?.apartados[0];
  const candidatas=t?.preguntas.filter(p=>p.apartado===grupo?.id)??[];
  const actual=candidatas.find(p=>p.pregunta_id===(abierta?.pregunta_id??pregunta));
  const valida=actual&&(!abierta||actual.revision_pregunta===abierta.revision_pregunta);
  const resumen=s.por_tema.find(a=>a.tema===tema);
  const lugar={tema,apartado:grupo?.id,revision_temario:t?.revision_temario};
  const obsoleta=!!(t && c?.tema===tema && c.revision_temario!==t.revision_temario);
  const fija=!!abierta && !obsoleta;
  const ref=actual?{pregunta_id:actual.pregunta_id,revision_pregunta:actual.revision_pregunta}:null;

  async function enviar(evento:object,plan:boolean) {
    esperar(true);avisar('');
    try {
      const r=await api.confirmarVoz(evento,cuenta,plan);
      const nuevo=await leerVoz();
      actualizar(nuevo);
      if(!plan){
        elegir('');nota('');pista(nuevo.cursor?.abierta?.ayuda??'');
        if(nuevo.fase!=='activa')duracion('');
      }
      guardarReintento(null);
      avisar(r.resultado===1?'Respuesta correcta guardada.':r.resultado===0?'Respuesta incorrecta guardada.':'Guardado en tu cuenta.');
    }catch(error){
      if(error instanceof ErrorHttp && error.status<500){
        guardarReintento(null);
        avisar(error.status===409?'La sesión ha cambiado o hay una pregunta pendiente. Actualiza para comprobarlo.':'Revisa los datos antes de guardar.');
      }else{
        guardarReintento({evento,plan});
        avisar('Sin confirmación. Puedes reintentar el mismo envío sin duplicarlo.');
      }
    }finally{esperar(false);}
  }
  function confirmar(tipo:string,payload:object){
    const plan=tipo==='plan_actualizado'||tipo==='pendiente_reabierto';
    const sesion_id=tipo==='inicio'||!s.sesion_id?crypto.randomUUID():s.sesion_id;
    void enviar({version:1,tipo,cliente_id:crypto.randomUUID(),sesion_id,revision_esperada:s.revision,
      cliente_at:Date.now(),payload},plan);
  }
  function guardarCursor(){
    const abiertaNueva=ref&&valida?{...ref,orden:abierta?.orden??['a','b','c','d'],ayuda:ayuda.trim()||null}:null;
    confirmar(activa?'cursor_actualizado':'inicio',{...lugar,ancla:ancla.trim(),abierta:abiertaNueva});
  }
  async function copiar(){
    const texto=['Continuemos en el proyecto TAI. Consulta AGENTS.md y PROGRESO.md.',
      'Mi punto guardado en la web es el tema '+tema+', '+grupo?.nombre+'. Sigue desde '+ancla+'.',
      abierta&&actual?'Quedó abierta '+actual.pregunta_id+'. '+(actual.ctx??'').replace(/\[\[img:([\w.-]+)\]\]/g,'[Consulta el diagrama en content/img/$1 antes de preguntar.]')+' '+actual.q+'\n'+
        abierta.orden.map(l=>l.toUpperCase()+') '+actual.op[l]).join('\n')+
        (abierta.ayuda?'\nYa hubo ayuda. No cuentes la respuesta como autónoma.':''):'',
      'Espera mi respuesta sin adelantar la solución. Al pausar, resume el punto exacto para que pueda confirmarlo en la web.'
    ].filter(Boolean).join('\n\n');
    try{await navigator.clipboard.writeText(texto);avisar('Guion copiado para el proyecto TAI.');}
    catch{avisar('No se pudo copiar. Puedes consultar el punto guardado arriba.');}
  }
  const tiempoValido=tiempo===''||(+tiempo>=0&&+tiempo<=1440&&Number.isInteger(+tiempo));
  const sinGuardar=activa&&(!t||ancla!==c?.ancla||tema!==c?.tema||grupo?.id!==c?.apartado||
    !!pregunta||ayuda.trim()!==(abierta?.ayuda??''));
  const tramo={segundos_efectivos:pausa||tiempo===''?null:Number(tiempo)*60};
  return <details className="panel voz-cuenta" onToggle={e=>desplegar(e.currentTarget.open)}>
    <summary>Mis sesiones de voz{c?' · T'+c.tema+' · '+s.fase+' · '+c.ancla:''}</summary>
    {mostrar&&<div className="stack">
      <p className="note">Confirma aquí lo que has estudiado en ChatGPT. No se graba audio. Las respuestas orales quedan fuera de la nota de examen.</p>
      {c&&<div className="ta-clave"><b>Último punto · Tema {c.tema}</b>
        <p>{c.ancla}{abierta?' · Pregunta abierta '+abierta.pregunta_id:''}</p>
        <small>{s.segundos_conocidos/60} min registrados{s.tramos_sin_duracion?' · '+s.tramos_sin_duracion+' tramos sin duración conocida':''}</small>
      </div>}
      <div className="row"><button className="btn ghost" disabled={ocupado} onClick={()=>location.reload()}>Actualizar sesión</button>
      {c&&<Link to={'/tema/'+c.tema}>Abrir tema guardado</Link>}</div>
      {datos===null&&<button className="btn ghost" onClick={()=>recargar(x=>x+1)}>Reintentar carga del tema</button>}
      {obsoleta&&<p role="alert">Ha cambiado el temario. Revisa el apartado y la pregunta antes de continuar.</p>}
      <fieldset disabled={ocupado||!!reintento} className="stack">
        <div className="panel-ta">
          <label>Tema de la sesión<select value={tema} disabled={fija||pausa} onChange={e=>{
            elegirTema(+e.target.value);elegirApartado('');punto('');elegir('');pista('');
          }}>{fichas.map(f=><option key={f.n} value={f.n}>T{f.n} · {f.titulo}</option>)}</select></label>
          <label>Apartado de lectura<select disabled={!t||fija||pausa} value={grupo?.id??''} onChange={e=>{
            elegirApartado(e.target.value);elegir('');punto('');pista('');
          }}>{t?.apartados.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></label>
        </div>
        <label>Siguiente punto<input value={ancla} maxLength={400} disabled={pausa} placeholder="Por ejemplo, listas ordenadas" onChange={e=>punto(e.target.value)}/></label>
        {!fija&&<label>Pregunta que queda abierta<select value={pregunta} disabled={pausa} onChange={e=>elegir(e.target.value)}>
          <option value="">Sin pregunta abierta</option>
          {candidatas.map(p=><option key={p.pregunta_id} value={p.pregunta_id}>{p.local} · {p.pregunta_id} · {p.q.slice(0,68)}</option>)}
        </select></label>}
        {actual&&valida&&<div className="stack">
          {actual.ctx&&<details><summary>Contexto del supuesto</summary><Contexto texto={actual.ctx} abierto/></details>}
          <b>{actual.q}</b>
          {(abierta?.orden??['a','b','c','d']).map(l=><div key={l}>{l.toUpperCase()}) {actual.op[l]}</div>)}
          <label>Pista recibida, si la hubo<input disabled={!!abierta?.ayuda||pausa} value={ayuda} maxLength={240} onChange={e=>pista(e.target.value)}/></label>
          {activa&&abierta&&!obsoleta&&<>
            <small>{ayuda.trim()?'Guardar con ayuda':'Guardar respuesta autónoma'}</small>
            <div className="row">{abierta.orden.map(l=><button className="btn" key={l} onClick={()=>confirmar(
              ayuda.trim()?'respuesta_con_ayuda':'respuesta_autonoma',
              {...ref,elegida:l,...(ayuda.trim()?{ayuda:ayuda.trim()}:{})})}>Elegí {l.toUpperCase()}</button>)}
              <button className="btn ghost" onClick={()=>confirmar('explicacion_sin_respuesta',{...ref})}>Me lo explicaron sin responder</button>
            </div>
          </>}
        </div>}
        <div className="row">
          {pausa?<button className="btn" onClick={()=>confirmar('reanudar',{})}>Reanudar sesión</button>:
            <button className="btn" disabled={!ancla.trim()||!grupo} onClick={guardarCursor}>{activa?'Guardar punto de lectura':'Iniciar sesión de estudio'}</button>}
          {c&&grupo&&c.apartado===grupo.id&&ancla===c.ancla&&!obsoleta&&<button className="btn ghost" onClick={copiar}>Copiar punto para ChatGPT</button>}
        </div>
        {activa&&<>
          <label>Nueva duda del punto guardado<input value={duda} maxLength={500} onChange={e=>nota(e.target.value)}/></label>
          <div><button className="btn ghost" disabled={!duda.trim()} onClick={()=>confirmar('duda_abierta',{duda_id:crypto.randomUUID(),nota:duda.trim()})}>Guardar duda</button></div>
        </>}
        {s.dudas.map(d=><div className="row" key={d.duda_id}>T{d.tema} · {d.nota}
          {activa&&<button className="btn ghost" onClick={()=>confirmar('duda_resuelta',{duda_id:d.duda_id})}>Marcar resuelta</button>}</div>)}
        {activa&&<label>Minutos efectivos desde el inicio o la última reanudación
          <input type="number" min="0" max="1440" placeholder="Déjalo vacío si no lo sabes" value={tiempo} onChange={e=>duracion(e.target.value)}/></label>}
        {sinGuardar&&<small>Guarda el punto de lectura antes de pausar o cerrar la sesión.</small>}
        {(activa||pausa)&&<div className="row">
          {activa&&<button className="btn" disabled={!tiempoValido||sinGuardar} onClick={()=>confirmar('pausa',tramo)}>Guardar pausa</button>}
          <button className="btn ghost" disabled={!tiempoValido||sinGuardar} onClick={()=>confirmar('cierre',tramo)}>Cerrar sesión de estudio</button>
        </div>}
        <div className="row"><button className="btn ghost" disabled={!grupo} onClick={()=>{
          const m=minutos?Math.max(1,Math.min(480,Math.floor(+minutos))):null;
          confirmar('plan_actualizado',{minutos:m,tareas:[{...lugar,minutos:m}]});
        }}>Guardar este apartado como plan de hoy</button>
        <small>{minutos?minutos+' min disponibles':'Duración libre'}</small></div>
      </fieldset>
      {resumen&&<p className="note">T{tema} · {resumen.aciertos} de {resumen.autonomas} autónomas correctas · {resumen.ayudas} con ayuda · {resumen.explicaciones} explicadas · {resumen.pendientes} pendientes</p>}
      {reintento&&<button className="btn" disabled={ocupado} onClick={()=>enviar(reintento.evento,reintento.plan)}>Reintentar el mismo envío</button>}
      <span role="status">{ocupado?'Guardando…':aviso}</span>
    </div>}
  </details>;
}
