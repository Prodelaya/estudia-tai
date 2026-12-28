import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Markdown } from '../components/Markdown';
import { BancoTema } from './BancoTema';
import { TestTema } from './TestTema';
import { SesionTarjetas } from '../components/Sesiones';
import { datos } from '../lib/datos';
import { useProgreso } from '../lib/progreso';

import { hoy } from '../lib/srs';
import { barajar, useCarga } from '../lib/useCarga';
import type { ContenidoTema } from '../lib/tipos';

const PESTANAS = [['leccion', 'Lección'], ['preguntas', 'Preguntas'], ['test', 'Test'], ['tarjetas', 'Tarjetas']] as const;

const coma = (x: number) => x.toString().replace('.', ',');

export function TemaVista() {
  const { n: nStr, pestana = 'leccion' } = useParams();
  const n = Number(nStr);
  const navegar = useNavigate();
  const carga = useCarga(async () => {
    const [temas, leccion, contenido] = await Promise.all([datos.temas(), datos.leccion(n), datos.contenido(n)]);
    return { tema: temas.find(t => t.n === n), leccion, contenido };
  }, [n]);
  if (!carga) return <p className="note">Cargando…</p>;
  if (!carga.tema) return <p className="empty">No existe el tema {n}.</p>;
  const { tema, leccion, contenido } = carga;

  return (
    <div className="stack">
      <div>
        <Link to="/" className="eyebrow">← Temas</Link>
        <h1>Tema {tema.n}. {tema.titulo}</h1>
        {tema.pts_2027 !== undefined ? (
          <p className="lead">{tema.boe && `Tema ${tema.boe} del BOE de 2026 · `}Escenario orientativo · ≈{coma(tema.test_2027 ?? tema.preg_test)} preguntas de test{tema.sup_2027 ? ` y ${coma(tema.sup_2027)} del supuesto II+III` : ''} por examen · {tema.horas_foco != null && `${tema.horas_foco} h de primera vuelta · `}{tema.horas} h previstas con refuerzo</p>
        ) : (
          <p className="lead">≈{coma(tema.preg_test)} preguntas de test por examen{tema.preg_sup3 ? ` y ${coma(tema.preg_sup3)} del supuesto III` : ''} · {tema.horas_foco != null && `${tema.horas_foco} h de primera vuelta · `}{tema.horas} h de estudio completo</p>
        )}
        {tema.novedad && <p className="note"><span className="chip warn">Novedad 2026</span> {tema.novedad}</p>}
      </div>
      <div className="tabs" role="tablist">
        {PESTANAS.map(([id, txt]) => (
          <button key={id} role="tab" aria-selected={pestana === id} onClick={() => navegar(`/tema/${n}/${id}`)}>{txt}</button>
        ))}
      </div>
      {pestana === 'leccion' && (leccion ? <Leccion md={leccion} /> : <p className="empty">Lección no disponible.</p>)}
      {pestana === 'preguntas' && (contenido ? <BancoTema key={n} c={contenido} /> : <p className="empty">Banco no disponible.</p>)}
      {pestana === 'tarjetas' && (contenido?.tarjetas.length ? <Tarjetas c={contenido} /> : <p className="empty">Tarjetas en preparación.</p>)}
      {pestana === 'test' && (contenido?.preguntas.length ? <TestTema key={n + location.search} c={contenido} /> : <p className="empty">Preguntas en preparación.</p>)}
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Leccion({ md }: { md: string }) {
  const secciones = useMemo(() => [...md.matchAll(/^## (.+)$/gm)].map(m => m[1]), [md]);
  // Anclas en los ## para el índice lateral.
  const conAnclas = useMemo(() => md.replace(/^## (.+)$/gm, (_, t) => `<h2 id="${slug(t)}">${t}</h2>`), [md]);
  return (
    <div className="lesson-grid">
      <nav className="toc" aria-label="Índice del tema">
        {secciones.map(s => <a key={s} href={`#${slug(s)}`} onClick={e => { e.preventDefault(); document.getElementById(slug(s))?.scrollIntoView({ behavior: 'smooth' }); }}>{s}</a>)}
      </nav>
      <Markdown texto={conAnclas} />
    </div>
  );
}

function Tarjetas({ c }: { c: ContenidoTema }) {
  const { porTarjeta } = useProgreso();
  const [sesion, setSesion] = useState<'repaso' | 'todas' | null>(null);
  const vencidas = c.tarjetas.filter(t => { const s = porTarjeta.get(t.id); return s && s.vence <= hoy(); });
  const nuevas = c.tarjetas.filter(t => !porTarjeta.has(t.id));
  if (sesion) {
    const lista = sesion === 'repaso' ? [...vencidas, ...nuevas.slice(0, 20)] : barajar(c.tarjetas);
    return <SesionTarjetas tarjetas={lista} temaDe={() => c.tema} onFin={() => setSesion(null)} />;
  }
  return (
    <div className="stack">
      <div className="stats">
        <div className="stat"><b>{vencidas.length}</b><span>para repasar hoy</span></div>
        <div className="stat"><b>{nuevas.length}</b><span>sin ver</span></div>
        <div className="stat"><b>{c.tarjetas.length}</b><span>en total</span></div>
      </div>
      <div className="row">
        <button className="btn" disabled={!vencidas.length && !nuevas.length} onClick={() => setSesion('repaso')}>Repasar ({vencidas.length} + {Math.min(20, nuevas.length)} nuevas)</button>
        <button className="btn ghost" onClick={() => setSesion('todas')}>Pasar todas</button>
      </div>
    </div>
  );
}


