import { Link } from 'react-router-dom';
import { datos, nombreExamen } from '../lib/datos';
import { fmt, valorar } from '../lib/correccion';
import { useProgreso } from '../lib/progreso';
import { useCarga } from '../lib/useCarga';

export const NOMBRE_PARTE: Record<string, string> = { ej1: 'Test', b3: 'Supuesto III', b4: 'Supuesto IV', b23: 'Supuesto II+III', ej1_iv: 'Test bloque IV' };
/**
 * Pablo se examina de test + supuesto de desarrollo: el del bloque III en los exámenes reales (formato hasta 2026) y
 * el de bloques II+III en las prácticas con el formato de 2026. El resto no se ofrece como simulacro.
 */
export const PARTES_SIMULACRO = ['ej1', 'b3', 'b23'];

export { nombreExamen };

export function Examenes() {
  const { progreso } = useProgreso();
  const examenes = useCarga(() => datos.examenes(), []);
  if (!examenes) return <p className="note">Cargando exámenes…</p>;
  return (
    <div className="stack">
      <div>
        <h1>Exámenes</h1>
        <p className="lead">Los reales, completos y tal como salieron, y cuatro prácticas con el formato de 2026. Todos se corrigen con las reglas de las bases: cada error resta un tercio y las reservas sustituyen a las anuladas. Verás tu puntuación neta; la nota sobre 50 es orientativa, porque el corte lo fija la Comisión en cada convocatoria.</p>
        <p className="note">Desde la convocatoria de 2026 (BOE-A-2026-24839) el supuesto combina los bloques II y III. Los supuestos de los exámenes reales son solo del bloque III, el formato anterior. Las «Prácticas 2027» combinan un test de preguntas reales, repartidas según el peso de cada tema con el programa nuevo, y un supuesto II+III escrito por Claude.</p>
      </div>
      <div className="list">
        {[...examenes].sort((a, b) => b.anio - a.anio || a.id.localeCompare(b.id)).map(e => {
          // Los intentos en modo práctica no cuentan como simulacro. Los anteriores a separar los modos no se
          // pueden clasificar: se muestran como «intento».
          const ultimo = progreso.intentos.find(i => i.examen_id === e.id && i.modo !== 'practica');
          return (
            <div key={e.id} className="exam-item">
              <div>
                <b>{nombreExamen(e.anio, e.id)}</b> <span className="meta">{e.convocatoria}</span>
                <div className="row" style={{ marginTop: 6 }}>
                  {e.partes.filter(p => PARTES_SIMULACRO.includes(p)).map(p => <span key={p} className="chip">{NOMBRE_PARTE[p] ?? p}</span>)}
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
        {!examenes.length && <p className="empty">Aún no hay exámenes cargados.</p>}
      </div>
    </div>
  );
}
