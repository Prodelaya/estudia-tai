import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Contexto, Pregunta } from '../components/Pregunta';
import { evaluarConvocatoria } from '../lib/baremo';
import { corregirParte, fmt, queCuentan, valorar } from '../lib/correccion';
import { datos, desdeExamen, explicacionesPorRef } from '../lib/datos';
import { PESTANA, borrarExamen, claveExamen, esMio, guardarExamen, leerExamen, marcarEntregado, nuevoId, restante, type ConfigExamen, type ExamenGuardado } from '../lib/examenGuardado';
import type { Resultado as ResultadoEscritura } from '../lib/cola';
import { useProgreso } from '../lib/progreso';
import { useCarga } from '../lib/useCarga';
import type { Examen, Letra, NotaParte, PreguntaVista } from '../lib/tipos';
import { NOMBRE_PARTE, PARTES_SIMULACRO, nombreExamen } from './Examenes';

type Item = PreguntaVista & { parte: string; n: number; reserva: boolean };

/** Tiempo de la última convocatoria para el ejercicio completo (test + supuesto). Revisar con cada convocatoria. */
export const MINUTOS_OFICIALES = 120;

/** Supuesto que se hace en modo oficial: el de bloques II+III si el examen lo tiene; si no, el del bloque III. */
export const supuestoOficial = (ex: Examen) => ('b23' in ex.partes ? 'b23' : 'b3' in ex.partes ? 'b3' : null);

/**
 * El modo oficial solo tiene sentido con un ejercicio único: test y supuesto juntos. Los reales con supuesto del
 * bloque III lo mantienen, porque el tiempo y la puntuación no cambiaron en 2026; solo el contenido del supuesto.
 */
export const admiteModoOficial = (ex: Examen) => ex.formato !== 'antiguo' && 'ej1' in ex.partes && supuestoOficial(ex) !== null;

const reloj = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(r).padStart(2, '0')}`;
};
const hora = (ts: number) => new Date(ts).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function ExamenEnCurso() {
  const { id = '' } = useParams();
  const { usuario } = useProgreso();
  const carga = useCarga(async () => ({ ex: await datos.examen(id), expl: await explicacionesPorRef() }), [id]);
  const [sesion, setSesion] = useState<{ config: ConfigExamen; inicial?: ExamenGuardado } | null>(null);
  if (!carga) return <p className="note">Cargando examen…</p>;
  if (!carga.ex) return <p className="empty">No existe el examen {id}.</p>;
  const nombre = usuario?.nombre ?? '';
  if (!sesion) return <Preparar key={id} ex={carga.ex} usuario={nombre} onEmpezar={(config, inicial) => setSesion({ config, inicial })} />;
  return <Hoja ex={carga.ex} expl={carga.expl} usuario={nombre} config={sesion.config} inicial={sesion.inicial} />;
}

function Preparar({ ex, usuario, onEmpezar }: { ex: Examen; usuario: string; onEmpezar: (c: ConfigExamen, inicial?: ExamenGuardado) => void }) {
  const disponibles = Object.keys(ex.partes).filter(p => PARTES_SIMULACRO.includes(p));
  const [partes, setPartes] = useState(disponibles.filter(p=>p!=='b4'));
  const control=ex.id.startsWith('Control_');
  const {progreso}=useProgreso();
  const [modo, setModo] = useState<ConfigExamen['modo']>('examen');
  const [minutos, setMinutos] = useState(0);
  const [guardado, setGuardado] = useState(() => leerExamen(usuario, ex.id));
  // Lo que otra pestaña responda, entregue o descarte mientras esta espera aquí se refleja al momento.
  useEffect(() => {
    const k = claveExamen(usuario, ex.id);
    const oir = (e: StorageEvent) => { if (e.key === k) setGuardado(leerExamen(usuario, ex.id)); };
    window.addEventListener('storage', oir);
    return () => window.removeEventListener('storage', oir);
  }, [usuario, ex.id]);
  // Al continuar se relee: la copia de la pantalla puede ser vieja y no debe pisar lo que otra pestaña respondió.
  const continuar = () => {
    const g = leerExamen(usuario, ex.id);
    if (g) onEmpezar(g.config, g);
    else setGuardado(null);
  };
  const oficial = admiteModoOficial(ex);
  const supuesto = supuestoOficial(ex);
  const respondidas = guardado ? Object.keys(guardado.resp).length : 0;
  const agotado = guardado ? restante(guardado) <= 0 : false;
  return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <div>
        <Link to="/examenes" className="eyebrow">← Exámenes</Link>
        <h1>{nombreExamen(ex.anio, ex.id)}</h1>
        <p className="lead">{ex.convocatoria}{ex.nota_formato ? `. ${ex.nota_formato}` : ''}</p>
        {ex.fuente && (
          <p className="meta ta-fuente">
            Fuente: {[ex.fuente.cuestionario, ex.fuente.plantilla && `plantilla: ${ex.fuente.plantilla}`, ex.fuente.version_plantilla && `versión ${ex.fuente.version_plantilla}`].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
      {control&&<p className="note">{progreso.intentos.some(i=>i.examen_id===ex.id)?'Ya has realizado este control. La repetición servirá como práctica.':'Material reservado. Solo el primer intento completo sin ayuda se usa como referencia. Las soluciones son didácticas.'}</p>}
      {guardado && (
        <div className="panel stack" role="status">
          <b>{agotado ? 'Se acabó el tiempo mientras estabas fuera' : 'Tienes este examen a medias'}</b>
          <p className="note" style={{ margin: 0 }}>
            Empezado el {hora(guardado.inicio)} · {respondidas} respondidas · {guardado.config.modo === 'examen' ? 'simulacro' : 'práctica'}
            {guardado.config.minutos ? ` · ${agotado ? 'tiempo agotado' : `quedan ${reloj(restante(guardado))}`}` : ''}
          </p>
          <div className="row">
            <button className="btn" onClick={continuar}>{agotado ? 'Entregar lo que había' : 'Continuar'}</button>
            <button className="btn ghost" onClick={() => { if (confirm('¿Descartar el examen a medias? Se pierden sus respuestas.')) { borrarExamen(usuario, ex.id, guardado.cliente_id); setGuardado(null); } }}>Descartar</button>
          </div>
        </div>
      )}
      {!guardado && oficial && (
        <div className="panel stack">
          <b>{ex.formato==='2027'?'Simulación cronometrada':'Examen cronometrado'}</b>
          <p className="note" style={{ margin: 0 }}>Test y {supuesto === 'b23' ? 'supuesto de los bloques II y III' : 'supuesto del bloque III'} juntos, {MINUTOS_OFICIALES} minutos (el tiempo de la última convocatoria) y corrección al final.</p>
          {supuesto === 'b3' && <p className="note" style={{ margin: 0 }}>Este supuesto es solo del bloque III, el formato hasta 2026. En la convocatoria de 2026 el supuesto combina los bloques II y III, así que tómalo como práctica de la parte del bloque III.</p>}
          <div className="row"><button className="btn" onClick={() => onEmpezar({ partes: ['ej1', supuesto!], modo: 'examen', minutos: MINUTOS_OFICIALES, oficial: true })}>Empezar · 120 min</button></div>
        </div>
      )}
      {!guardado && !control && (
        <div className="panel stack">
          <b>{oficial ? 'O a tu manera' : 'Configuración'}</b>
          {!oficial && ex.formato === 'antiguo' && <p className="note" style={{ margin: 0 }}>Formato antiguo: su estructura y su tiempo no son los de la convocatoria actual, así que no hay modo oficial. Pon el tiempo que quieras.</p>}
          {disponibles.map(p => {
            const qs = ex.partes[p].preguntas;
            return (
              <label key={p} className="chk">
                <input type="checkbox" checked={partes.includes(p)} onChange={e => setPartes(e.target.checked ? [...partes.filter(x=>p==='ej1'||x==='ej1'),p] : partes.filter(x => x !== p))} />
                {ex.partes[p].titulo ?? NOMBRE_PARTE[p]} <span className="meta">({qs.filter(q => !q.reserva).length} + {qs.filter(q => q.reserva).length} reserva)</span>
              </label>
            );
          })}
          <label className="chk">Modo
            <select value={modo} onChange={e => setModo(e.target.value as ConfigExamen['modo'])}>
              <option value="examen">Simulacro: corrección al final</option>
              <option value="practica">Práctica: corrección en cada pregunta</option>
            </select>
          </label>
          {modo === 'practica' && <p className="note" style={{ margin: 0 }}>En práctica ves la solución al responder, así que se guarda como práctica y no da nota orientativa ni cuenta como simulacro.</p>}
          <label className="chk">Tiempo en minutos
            <input type="number" min={0} max={300} step={1} value={minutos} onChange={e => setMinutos(Math.max(0, Math.min(300, Math.round(Number(e.target.value) || 0))))} style={{ width: 90 }} />
            <span className="meta">0 = sin límite (se muestra el tiempo que llevas)</span>
          </label>
          <div className="row"><button className={oficial ? 'btn ghost' : 'btn'} disabled={!partes.length} onClick={() => onEmpezar({ partes: disponibles.filter(p => partes.includes(p)), modo, minutos })}>Empezar</button></div>
        </div>
      )}
    </div>
  );
}

function Hoja({ ex, expl, usuario, config, inicial }: { ex: Examen; expl: Map<string, string>; usuario: string; config: ConfigExamen; inicial?: ExamenGuardado }) {
  const { responder, registrar, guardarIntento, progreso, porPregunta } = useProgreso();
  const items: Item[] = useMemo(() => config.partes.flatMap(p => ex.partes[p].preguntas.map(q => ({
    ...desdeExamen(q, ex, p), parte: p, n: q.n, reserva: q.reserva,
    explicacion: [expl.get(q.id), q.nota_clave].filter(Boolean).join('\n\n') || undefined,
  }))), [ex, expl, config.partes]);
  const [i, setI] = useState(() => Math.min(inicial?.i ?? 0, items.length - 1));
  const [resp, setResp] = useState<Record<string, Letra>>(inicial?.resp ?? {});
  const [notas, setNotas] = useState<Record<string, NotaParte> | null>(null);
  const [guardadoIntento, setGuardadoIntento] = useState<ResultadoEscritura | 'guardando'>('guardando');
  // otraPestana: este examen se continuó, entregó o descartó en otra pestaña; aquí ya no se responde ni se entrega.
  // sinAlmacen: el navegador no deja autoguardar; se sigue, pero cerrar la pestaña pierde el examen.
  const [otraPestana, setOtraPestana] = useState(false);
  const [sinAlmacen, setSinAlmacen] = useState(false);
  const bloqueada = useRef(false);
  const sinGuardar = useRef(false);
  const inicio = useRef(inicial?.inicio ?? Date.now());
  const clienteId = useRef(inicial?.cliente_id ?? nuevoId());
  const modoGuardado = useRef<'nuevo' | 'tomar' | 'seguir'>(inicial ? 'tomar' : 'nuevo');
  const entregado = useRef(false);
  const control=ex.id.startsWith('Control_');
  const nuevoControl=useRef(control&&config.oficial===true&&config.minutos===120&&
    !progreso.intentos.some(a=>a.examen_id===ex.id)&&!items.some(q=>porPregunta.has(q.id)));
  useEffect(()=>{
    if(!control)return;
    const k='tai:control:'+usuario+':'+ex.id;
    try{
      const antes=localStorage.getItem(k);
      if(antes && antes!==clienteId.current)nuevoControl.current=false;
      if(!antes)localStorage.setItem(k,clienteId.current);
    }catch{nuevoControl.current=false;}
  },[usuario,ex.id,control]);
  const fin = config.minutos ? inicio.current + config.minutos * 6e4 : 0;
  const [ahora, setAhora] = useState(Date.now());
  const practica = config.modo === 'practica';
  // Preguntas que puntúan: las reservas solo cuentan si sustituyen a una anulada.
  const cuentan = useMemo(() => new Set(config.partes.flatMap(p => queCuentan(ex.partes[p]).map(q => q.id))), [ex, config.partes]);

  const bloquear = () => { bloqueada.current = true; setOtraPestana(true); };

  // Autoguardado en el navegador en cada cambio, hasta entregar. Solo escribe la pestaña que hace el examen.
  useEffect(() => {
    if (entregado.current || bloqueada.current || sinGuardar.current) return;
    const r = guardarExamen(usuario, ex.id, { v: 1, config, resp, i, inicio: inicio.current, cliente_id: clienteId.current, pestana: PESTANA }, modoGuardado.current);
    if (r === 'ok') modoGuardado.current = 'seguir';
    else if (r === 'otra-pestana') bloquear();
    else { sinGuardar.current = true; setSinAlmacen(true); }
  }, [usuario, ex.id, config, resp, i]);

  // Si otra pestaña continúa, entrega o descarta este examen, esta se entera al momento y deja de responder.
  useEffect(() => {
    const k = claveExamen(usuario, ex.id);
    const oir = (e: StorageEvent) => {
      if (e.key !== k || entregado.current || sinGuardar.current || modoGuardado.current !== 'seguir') return;
      if (!esMio(usuario, ex.id, clienteId.current, PESTANA)) bloquear();
    };
    window.addEventListener('storage', oir);
    return () => window.removeEventListener('storage', oir);
  }, [usuario, ex.id]);

  async function entregar() {
    if (entregado.current || bloqueada.current) return;
    if (!sinGuardar.current && !esMio(usuario, ex.id, clienteId.current, PESTANA)) { bloquear(); return; }
    entregado.current = true;
    // Si se acabó el tiempo con la pestaña cerrada, la entrega cuenta en la hora de fin, no al volver.
    const hora = fin ? Math.min(Date.now(), fin) : Date.now();
    const medible=nuevoControl.current && config.partes.every(p=>queCuentan(ex.partes[p]).some(q=>resp[q.id]));
    const n = Object.fromEntries(config.partes.map(p => [p, { ...corregirParte(ex.partes[p], resp), version:'2026.12-v2', inedito:medible }]));
    setNotas(n);
    marcarEntregado(usuario, ex.id, clienteId.current);
    // En simulacro se registran también los blancos de las preguntas que puntúan, para que vuelvan en el repaso.
    // En práctica cada respuesta ya se guardó al darla. Los ids del lote derivan del examen: reenviarlo
    // (otra pestaña, un reintento) no duplica nada.
    if (!practica) registrar(items.filter(q => resp[q.id] || cuentan.has(q.id)).map(q => ({ q, elegida: resp[q.id] ?? null })), 'examen', 'simulacro', clienteId.current, hora);
    const r = await guardarIntento({
      examen_id: ex.id, partes: config.partes, notas: n, respuestas: resp, segundos: Math.max(0, Math.round((hora - inicio.current) / 1000)),
      modo: practica ? 'practica' : 'simulacro', limite: config.minutos || null, cliente_id: clienteId.current, ts: hora,
    }, setGuardadoIntento);
    // Si quedó en cola, alFinal (setGuardadoIntento) cambiará el aviso cuando se guarde o se rechace.
    setGuardadoIntento(actual => (actual === 'guardando' ? r : actual));
  }
  const fuera = () => fin > 0 && Date.now() >= fin;

  // Al reanudar con el tiempo ya agotado, se entrega en el acto, sin dejar responder.
  const agotadoAlEmpezar = fin > 0 && Date.now() >= fin;
  useEffect(() => { if (agotadoAlEmpezar) entregar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (notas) return;
    const t = setInterval(() => { setAhora(Date.now()); if (fin && Date.now() >= fin) entregar(); }, 1000);
    return () => clearInterval(t);
  });

  if (notas) return <Resultado ex={ex} items={items} resp={resp} notas={notas} practica={practica} cuentan={cuentan} guardado={guardadoIntento} />;
  if (otraPestana) return (
    <div className="stack" style={{ maxWidth: 640 }}>
      <p className="note" role="alert">Este examen se ha continuado, entregado o descartado en otra pestaña, así que aquí ya no se puede responder ni entregar (para no pisar sus respuestas). Si quieres seguirlo aquí, cierra la otra pestaña, recarga esta y pulsa «Continuar».</p>
      <div className="row"><Link className="btn ghost" to="/examenes">Volver a exámenes</Link></div>
    </div>
  );
  if (agotadoAlEmpezar) return <p className="note">Se acabó el tiempo: entregando…</p>;

  const q = items[i];
  const corregida = practica && !!resp[q.id];
  const etiqueta = (x: Item) => `${x.parte === 'ej1' ? 'T' : 'S'}${x.reserva ? 'R' : ''}${x.n}`;
  // Lo que se pulsa después de la hora no cuenta: entrega en ese momento.
  const elegir = (l: Letra) => {
    if (fuera()) { void entregar(); return; }
    setResp(r => ({ ...r, [q.id]: l }));
    if (practica) responder(q, l, 'examen', 'practica');
  };
  return (
    <div className="exam-grid">
      <div className="stack" style={{ minWidth: 0 }}>
        {sinAlmacen && (
          <p className="note" role="alert">Este navegador no deja guardar el examen en curso: si cierras o recargas la pestaña, se perderá lo que lleves.</p>
        )}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="eyebrow">{ex.partes[q.parte].titulo ?? NOMBRE_PARTE[q.parte]}{q.reserva ? ' · reserva' : ''}</span>
          <span className="meta">{i + 1} de {items.length}{practica ? ' · práctica' : config.oficial ? ' · modo oficial' : ''}</span>
        </div>
        {q.ctx && <details className="ctxbox" open={q.n === 1 && !q.reserva}><summary>Enunciado del supuesto</summary><Contexto texto={q.ctx} /></details>}
        <Pregunta key={q.id} q={q} elegida={resp[q.id]} corregida={corregida} mostrarContexto={false} onElegir={elegir} cabecera={`Pregunta ${q.n}`} />
        <div className="row">
          <button className="btn ghost" disabled={!i} onClick={() => setI(i - 1)}>Anterior</button>
          <button className="btn ghost" disabled={!resp[q.id] || corregida} onClick={() => (fuera() ? void entregar() : setResp(({ [q.id]: _, ...r }) => r))}>Dejar en blanco</button>
          <button className="btn" onClick={() => (i < items.length - 1 && !fuera() ? setI(i + 1) : void entregar())}>{i < items.length - 1 ? 'Siguiente' : 'Entregar'}</button>
        </div>
      </div>
      <aside className="sheet" aria-label="Hoja de respuestas">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <b>Hoja de respuestas</b>
          {fin > 0
            ? <span className="timer" title="Tiempo restante">{reloj(fin - ahora)}</span>
            : <span className="meta" title="Tiempo transcurrido">{reloj(ahora - inicio.current)}</span>}
        </div>
        <p className="meta" style={{ margin: '4px 0 0' }}>{sinAlmacen ? 'Sin autoguardado en este navegador.' : 'Se guarda solo en este navegador mientras haces el examen.'}</p>
        {config.partes.map(p => (
          <div key={p}>
            <h4>{ex.partes[p].titulo ?? NOMBRE_PARTE[p]}</h4>
            <div className="cells">
              {items.map((x, k) => x.parte === p && (
                <button key={x.id} className={`cell ${resp[x.id] ? 'done' : ''} ${k === i ? 'cur' : ''}`} onClick={() => setI(k)}>{etiqueta(x)}</button>
              ))}
            </div>
          </div>
        ))}
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn" onClick={() => { if (confirm(`¿Entregar? Llevas ${Object.keys(resp).length} de ${items.length} respondidas.`)) entregar(); }}>Entregar</button>
        </div>
      </aside>
    </div>
  );
}

function Resultado({ ex, items, resp, notas, practica, cuentan, guardado }: {
  ex: Examen; items: Item[]; resp: Record<string, Letra>; notas: Record<string, NotaParte>; practica: boolean; cuentan: Set<string>; guardado: ResultadoEscritura | 'guardando';
}) {
  const [revision, setRevision] = useState<'falladas' | 'todas' | null>(null);
  const [cupo,setCupo]=useState(false);
  const lista = items.filter(q => revision === 'todas' || (q.ok && !q.anulada && resp[q.id] !== q.ok && (resp[q.id] || cuentan.has(q.id))));
  const nombre = (p: string) => ex.partes[p].titulo ?? NOMBRE_PARTE[p] ?? p;
  const criterios = Object.fromEntries(Object.keys(notas).map(p => [p, ex.partes[p].criterio]));

  return (
    <div className="stack">
      <div>
        <span className="eyebrow">{nombreExamen(ex.anio, ex.id)}{practica ? ' · práctica' : ''}</span>
        <h1>Resultado</h1>
        {!practica&&/^LI_(201[567]|2025)/.test(ex.id)&&<label className="chk"><input type="checkbox" checked={cupo} onChange={e=>setCupo(e.target.checked)}/> Aplicar cupo de reserva de esta convocatoria</label>}
        {practica
          ? <p className="lead">Era práctica (con la solución a la vista), así que no cuenta como simulacro. Estos números sirven para ver dónde fallas, no para estimar la nota.</p>
          : evaluarConvocatoria(ex.id, notas, cupo).map((l, k) => <p key={k} className={k ? 'note' : 'lead'}>{l}</p>)}
        <p className="meta">
          {guardado === 'guardando' ? 'Guardando el intento…'
            : guardado === 'ok' ? 'Intento guardado.'
            : guardado === 'rechazado' ? 'El servidor rechazó el intento y no se ha guardado. Las respuestas sí se han registrado para el repaso.'
            : 'El intento no se ha podido guardar todavía: está en cola y se reintentará (mira el aviso de la cabecera).'}
        </p>
      </div>
      <div className="panel" style={{ overflowX: 'auto' }}>
        <table className="res">
          <thead><tr><th>Parte</th><th>Aciertos</th><th>Errores</th><th>En blanco</th><th>Neta</th></tr></thead>
          <tbody>
            {Object.entries(notas).map(([p, n]) => {
              const v = valorar(n, criterios[p]);
              return (
                <tr key={p}>
                  <td>{nombre(p)}</td><td>{n.a}</td><td>{n.e}</td><td>{n.b}</td>
                  <td><b>{fmt(v.neta)}</b> <span className="meta">de {v.total}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="row">
        <button className="btn" onClick={() => setRevision('falladas')}>Revisar falladas y en blanco</button>
        <button className="btn ghost" onClick={() => setRevision('todas')}>Revisar todas</button>
        <Link className="btn ghost" to="/repaso">Ir al repaso</Link>
        <Link className="btn ghost" to="/examenes">Volver a exámenes</Link>
      </div>
      {revision && (
        <div className="stack">
          {lista.map(q => <Pregunta key={q.id} q={q} elegida={resp[q.id]} corregida cabecera={`${NOMBRE_PARTE[q.parte] ?? q.parte} · ${q.reserva ? 'reserva ' : ''}${q.n}${resp[q.id] ? '' : ' · en blanco'}`} />)}
          {!lista.length && <p className="empty">Ninguna fallada ni en blanco.</p>}
        </div>
      )}
    </div>
  );
}
