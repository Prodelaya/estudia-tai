import { Link } from 'react-router-dom';
import { datos, idProgreso, nombreExamen, pesoTema } from '../lib/datos';
import { useProgreso } from '../lib/progreso';
import { contestada, evaluable } from '../lib/repaso';
import { hoy } from '../lib/srs';
import { useCarga } from '../lib/useCarga';

export function Inicio() {
  const { progreso, porPregunta, porTarjeta } = useProgreso();
  const temas = useCarga(async () => {
    const ts = await datos.temas();
    return Promise.all(ts.map(async t => ({ ...t, contenido: await datos.contenido(t.n) })));
  }, []);
  if (!temas) return <p className="note">Cargando temas…</p>;

  const primeraVuelta = (cantidad: number) =>
    temas.slice(0, cantidad).reduce((total, tema) => total + (tema.horas_foco ?? tema.horas), 0);

  // Las que solo tienen blancos de simulacro no se han contestado nunca.
  const contestadas = progreso.preguntas.filter(contestada);
  const respondidas = contestadas.length;
  const aciertoMedio = respondidas ? Math.round((contestadas.filter(p => p.ultima).length / respondidas) * 100) : 0;
  // Acierto la primera vez que contestaste cada pregunta: mide lo que sabes, no lo que has memorizado al repetir.
  const conPrimera = progreso.preguntas.filter(p => p.primera === 0 || p.primera === 1);
  const aciertoPrimera = conPrimera.length ? Math.round((conPrimera.filter(p => p.primera === 1).length / conPrimera.length) * 100) : null;
  const venceHoy = progreso.srs.filter(s => s.vence <= hoy()).length;
  const ultimo = progreso.intentos.find(i => i.modo !== 'practica');

  return (
    <div className="stack">
      <div>
        <h1>Tus {temas.length} temas</h1>
        <p className="lead">Estudia en este orden para el supuesto II + III. Los 20 primeros cubren los dos bloques y cinco refuerzos para el test. La primera vuelta requiere {primeraVuelta(23)} h para los primeros 23 temas y {primeraVuelta(temas.length)} h para los {temas.length}. Las horas de estudio completo de cada ficha incluyen esa primera vuelta. Reserva otras 4 horas semanales para practicar. El peso es la estimación anterior de la web. El número grande identifica el tema.</p>
      </div>
      <div className="stats">
        <div className="stat"><b>{respondidas}</b><span>preguntas practicadas</span></div>
        <div className="stat"><b>{aciertoMedio}%</b><span>acierto en el último intento de cada una</span></div>
        <div className="stat"><b>{aciertoPrimera === null ? '—' : `${aciertoPrimera}%`}</b><span>acierto la primera vez que las contestaste</span></div>
        <div className="stat"><b>{venceHoy}</b><span>tarjetas para repasar hoy</span></div>
        <div className="stat"><b>{ultimo ? nombreExamen(Number(ultimo.examen_id.slice(3, 7)), ultimo.examen_id) : '—'}</b><span>{ultimo && !ultimo.modo ? 'último intento' : 'último simulacro'}</span></div>
      </div>
      <div className="temas">
        {temas.map((t, i) => {
          const preg = t.contenido?.preguntas.filter(evaluable) ?? [];
          const tarj = t.contenido?.tarjetas ?? [];
          const dominadas = preg.filter(p => porPregunta.get(idProgreso(p))?.ultima === 1).length;
          const nuevasTarj = tarj.filter(c => !porTarjeta.has(c.id)).length;
          return (
            <Link key={t.n} className="tema-card" to={`/tema/${t.n}`}>
              <div className="tema-num">{t.n}<small title={t.boe ? `Tema ${t.boe} del programa del BOE de 2026` : undefined}>{t.boe ?? `BLOQUE ${t.bloque}`}</small></div>
              <div>
                <h3><span className="chip">{i + 1}.º</span> {t.titulo}{t.novedad && <> <span className="chip warn" title={t.novedad}>Novedad 2026</span></>}</h3>
                <div className="meta">
                  {t.horas_foco != null && `${t.horas_foco} h de primera vuelta · `}peso orientativo {pesoTema(t).toFixed(1).replace('.', ',')} pts{t.pts_2027 !== undefined && ` (histórico ${t.pts.toFixed(1).replace('.', ',')})`} · {preg.length ? `${dominadas}/${preg.length} preguntas` : 'contenido en preparación'}
                  {tarj.length > 0 && ` · ${nuevasTarj} tarjetas sin ver`}
                </div>
                <div className="bar"><i style={{ width: `${preg.length ? (dominadas / preg.length) * 100 : 0}%` }} /></div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
