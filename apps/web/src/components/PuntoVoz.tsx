import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { apartado, aptas, type Ficha } from '../lib/estudio';
import type { EstadoVoz, Acceso, Vinculo } from '../lib/voz';
import './SesionVoz.css';

function Vincular({cuenta}:{cuenta:string}){
  const [v,cambiar]=useState<Vinculo|null>(null);
  const [fallo,avisar]=useState(false);
  const [sinConfirmar,marcar]=useState(false);
  const [enviando,esperar]=useState(false);
  const [intento,consultar]=useState(0);
  useEffect(()=>{
    if(enviando)return;
    let vivo=true, leyendo=false;
    const refrescar=async()=>{
      if(leyendo)return;
      leyendo=true;
      try{
        const actual=await api.vinculoVoz(cuenta);
        if(vivo){cambiar(actual);avisar(false);}
      }catch{if(vivo)avisar(true);}
      finally{leyendo=false;}
    };
    void refrescar();
    const reloj=window.setInterval(()=>{if(!document.hidden)void refrescar();},60000);
    window.addEventListener('focus',refrescar);
    return ()=>{vivo=false;window.clearInterval(reloj);window.removeEventListener('focus',refrescar);};
  },[cuenta,intento,enviando]);
  async function permitir(acceso:Acceso){
    if(!v?.disponible||enviando)return;
    marcar(false);esperar(true);
    try{cambiar(await api.accesoVoz(cuenta,v.dispositivo,acceso));avisar(false);}
    catch{marcar(true);}
    finally{esperar(false);}
  }
  if(!v)return fallo?<div role="status">No se pudo consultar la vinculación. <button className="btn ghost" onClick={()=>consultar(n=>n+1)}>Reintentar</button></div>:<span>Consultando el permiso del tutor…</span>;
  if(!v.disponible)return <span className="meta">Tutor sin vincular. Las clases de ChatGPT aún no se sincronizan con esta cuenta.</span>;
  const permiso=v.acceso==='guardar'?'Lectura y guardado autorizados':v.acceso==='leer'?'Solo lectura autorizada':'Tutor sin vincular';
  return <details>
    <summary>{permiso} · Gestionar acceso</summary>
    <p>El dispositivo <b>{v.dispositivo}</b> podrá consultar tus sesiones, respuestas de voz, dudas y plan de estudio. Si permites guardar, también podrá registrar avances y actualizar el plan. El permiso dura 90 días y puedes retirarlo aquí.</p>
    {v.expira&&<p>Válido hasta el {new Date(v.expira).toLocaleString('es-ES',{timeZone:'Europe/Madrid'})} (Madrid).</p>}
    <div className="row">
      <button className="btn" disabled={enviando} onClick={()=>permitir('guardar')}>{v.acceso==='guardar'?'Renovar lectura y guardado':'Permitir leer y guardar'}</button>
      <button className="btn ghost" disabled={enviando} onClick={()=>permitir('leer')}>{v.acceso==='leer'?'Renovar solo lectura':'Permitir solo lectura'}</button>
      {v.acceso!=='ninguno'&&<button className="btn ghost" disabled={enviando} onClick={()=>permitir('ninguno')}>Desvincular</button>}
    </div>
    {sinConfirmar&&<p role="alert">No se pudo confirmar el cambio. Comprueba el permiso actual antes de volver a intentarlo.</p>}
    {fallo&&<span role="alert">No se pudo actualizar el permiso. <button onClick={()=>consultar(n=>n+1)}>Comprobar de nuevo</button></span>}
  </details>;
}

export function PuntoVoz({estado:s,cuenta,fichas}:{estado:EstadoVoz;cuenta:string;fichas:Ficha[]}){
  const c=s.cursor, nombre=s.nombre_apartado;
  const ficha=fichas.find(f=>f.n===c?.tema);
  const ruta='/tema/'+c?.tema;
  const conTest=nombre&&ficha&&aptas(ficha.banco).some(p=>apartado(p)===nombre);
  return <section className="panel stack punto-voz" aria-label="Punto de lectura">
    <div className="ta-etiqueta">Punto de lectura · Proyecto TAI</div>
    {c?<><h2>Tema {c.tema} · {nombre??'Revisar apartado'}</h2>
      {c.ancla&&<div>{c.ancla}</div>}
      {!nombre&&<span className="meta">El temario ha cambiado. Comprueba el apartado antes de retomar la sesión.</span>}
      {c.abierta&&<span>Pregunta abierta · {c.abierta.pregunta_id} {c.abierta.ayuda?'· Con ayuda':''}</span>}
      <div className="row">
        {conTest&&<Link className="btn" to={ruta+'/test?apartado='+encodeURIComponent(nombre)}>Test de {nombre}</Link>}
        <Link className="btn ghost" to={ruta+'/test'}>Test del tema</Link>
        <Link className="btn ghost" to={ruta}>Ver tema</Link>
      </div></>:<h2>Aún no hay un punto de lectura en esta cuenta</h2>}
    <span>En el proyecto TAI puedes decir «Continuemos estudiando».</span>
    <Vincular cuenta={cuenta}/>
  </section>;
}
