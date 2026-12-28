import { Link, useSearchParams } from 'react-router-dom';
import { datos, nombreExamen } from '../lib/datos';
import { fmt, valorar } from '../lib/correccion';
import { useProgreso } from '../lib/progreso';
import { useCarga } from '../lib/useCarga';

export const NOMBRE_PARTE: Record<string, string> = { ej1: 'Test', b3: 'Supuesto III', b4: 'Supuesto IV', b23: 'Supuesto II+III', ej1_iv: 'Test bloque IV' };
/**
 * El itinerario de desarrollo usa III en históricos y II + III en las prácticas actuales.
 */
export const PARTES_SIMULACRO = ['ej1', 'b3', 'b23', 'b4'];

export { nombreExamen };

export function Examenes() {
  const [params] = useSearchParams();
  const filtro = params.get('tipo');
  const historicos = filtro === 'historicos';
  const simulacros = filtro === 'simulacros';
  const { progreso } = useProgreso();
  const examenes = useCarga(() => datos.examenes(), []);
  if (!examenes) return <p className="note">Cargando exámenes…</p>;
  const lista = examenes.filter(e => historicos ? e.id.startsWith('LI_') :
    simulacros ? /^(P2027|Control)_/.test(e.id) : true);
  return (
    <div className="stack">
      <div>
        <h1>Exámenes</h1>
        <p className="lead">Elige un control reservado, una práctica mixta o un examen histórico. Comprueba el formato y la procedencia de la clave antes de interpretar el resultado.</p>
        <p className="note">Desde la convocatoria de 2026 (BOE-A-2026-24839) el supuesto de desarrollo combina los bloques II y III. En los históricos puedes practicar el supuesto III y, cuando esté disponible, el IV. Las prácticas mixtas reutilizan preguntas del temario. Los controles se reservan para medir el primer intento.</p>
      </div>
      <nav className="row" aria-label="Tipo de examen">
        <Link className={'btn' + (historicos || simulacros ? ' ghost' : '')} aria-current={!historicos && !simulacros ? 'page' : undefined} to="/examenes">Todos</Link>
        <Link className={'btn' + (historicos ? '' : ' ghost')} aria-current={historicos ? 'page' : undefined} to="?tipo=historicos">Históricos</Link>
        <Link className={'btn' + (simulacros ? '' : ' ghost')} aria-current={simulacros ? 'page' : undefined} to="?tipo=simulacros">Simulacros</Link>
      </nav>
      <div className="list">
        {[...lista].sort((a, b) => b.anio - a.anio || a.id.localeCompare(b.id)).map(e => {
          // Los intentos en modo práctica no cuentan como simulacro. Los anteriores a separar los modos no se
          // pueden clasificar: se muestran como «intento».
          const ultimo = progreso.intentos.find(i => i.examen_id === e.id && i.modo !== 'practica');
          return (
            <div key={e.id} className="exam-item">
              <div>
                <b>{nombreExamen(e.anio, e.id)}</b> <span className="meta">{e.convocatoria}</span>
                <div className="row" style={{ marginTop: 6 }}>
                  {e.partes.filter(p => PARTES_SIMULACRO.includes(p)).map(p => <span key={p} className="chip">{NOMBRE_PARTE[p] ?? p}</span>)}
                  {e.id.startsWith('Control_') && <span className="chip warn">{progreso.intentos.some(i=>i.examen_id===e.id) ? 'Ya realizado' : 'Reservado'}</span>}
                  {e.fuente_clave === 'oficial-provisional' && <span className="chip warn">Clave provisional</span>}
                  {e.partes.includes('b23') && <span className="chip">Formato 2026 · práctica no oficial</span>}
                </div>
                {ultimo && (
                  <div className="note" style={{ marginTop: 6 }}>
                    {ultimo.modo ? 'Último simulacro' : 'Último intento'}: {Object.entries(ultimo.notas).map(([p, n]) => `${NOMBRE_PARTE[p] ?? p} neta ${fmt(valorar(n).neta)}`).join(' · ')}
                  </div>
                )}
              </div>
              <Link className="btn" to={`/examenes/${e.id}`}>Hacer examen</Link>
            </div>
          );
        })}
        {!lista.length && <p className="empty">Aún no hay exámenes cargados.</p>}
      </div>
    </div>
  );
}
