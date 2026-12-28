import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pregunta } from '../components/Pregunta';
import { desdeTema, etiquetaHistorica } from '../lib/datos';
import { apartado, aptas, normalizar } from '../lib/estudio';
import { cumple, TIPOS, tipoValido } from '../lib/filtros';
import type { ContenidoTema, PreguntaTema } from '../lib/tipos';

const pagina = 10;
const tipos = TIPOS.filter(t => t !== 'Mixto');

function FichaPregunta({ pregunta, tema }: { pregunta: PreguntaTema; tema: number }) {
  const [visible, mostrar] = useState(false);
  return (
    <div className="consulta-pregunta">
      <Pregunta q={desdeTema(pregunta, tema)} cabecera={apartado(pregunta) + ' · ' + pregunta.id}
        corregida={visible} consulta />
      <button className="btn ghost" aria-expanded={visible} onClick={() => mostrar(!visible)}>
        {visible ? 'Ocultar solución' : 'Ver solución y explicación'}
      </button>
    </div>
  );
}

export function BancoTema({ c }: { c: ContenidoTema }) {
  const [params, cambiar] = useSearchParams();
  const [texto, buscar] = useState('');
  const [limite, ampliar] = useState(pagina);
  const banco = useMemo(() => aptas(c), [c]);
  const apartados = [...new Set(banco.map(apartado))];
  const ep = params.get('apartado') ?? '';
  const opcion = params.get('tipo');
  const tipo = tipoValido(opcion) && opcion !== 'Mixto' ? opcion : 'Todas';
  const base = banco.filter(p => !ep || apartado(p) === ep);
  const palabra = normalizar(texto);
  const lista = base.filter(p => cumple(p, tipo) && (!palabra ||
    normalizar([p.id, p.ref, p.tipo === 'historica' ? etiquetaHistorica(p) : '', p.q, ...Object.values(p.op)].join(' ')).includes(palabra)));
  const filtros = new URLSearchParams({ tipo });
  if (ep) filtros.set('apartado', ep);
  function filtrar(campo: string, valor: string) {
    const siguiente = new URLSearchParams(params);
    if (valor) siguiente.set(campo, valor);
    else siguiente.delete(campo);
    cambiar(siguiente, { replace: true });
    ampliar(pagina);
  }
  return (
    <section className="stack banco-tema">
      <div>
        <h2>Banco de preguntas</h2>
        <p className="note">Consulta libre. Mostrar una solución no cuenta como intento. Las anuladas y obsoletas están en el archivo del test.</p>
      </div>
      <div className="config-ta">
        <label>Apartado
          <select aria-label="Apartado del banco" value={ep} onChange={e => filtrar('apartado', e.target.value)}>
            <option value="">Tema completo</option>
            {ep && !apartados.includes(ep) && <option value={ep}>Apartado no disponible</option>}
            {apartados.map(a => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label>Tipo de pregunta
          <select aria-label="Tipo de pregunta" value={tipo} onChange={e => filtrar('tipo', e.target.value)}>
            {tipos.map(t => <option key={t} value={t}>{t} · {base.filter(q => cumple(q, t)).length}</option>)}
          </select>
        </label>
        <label>Buscar en el banco
          <input type="search" value={texto} placeholder="Texto, referencia o ID"
            onChange={e => { buscar(e.target.value); ampliar(pagina); }} />
        </label>
      </div>
      <div className="row recuento">
        <span className="ta-etiqueta" role="status">{lista.length} {lista.length === 1 ? 'pregunta' : 'preguntas'}</span>
        {lista.length > 0 && !palabra &&
          <Link className="btn" to={'/tema/' + c.tema + '/test?' + filtros}>Configurar test con estos filtros</Link>}
        {(ep || tipo !== 'Todas' || texto) && <button className="btn ghost" onClick={() => {
          cambiar({}, { replace: true }); buscar(''); ampliar(pagina);
        }}>Limpiar filtros</button>}
      </div>
      {!lista.length && <p className="empty">Ninguna pregunta coincide con la búsqueda.</p>}
      {lista.slice(0, limite).map(p => <FichaPregunta key={p.id} pregunta={p} tema={c.tema} />)}
      {lista.length > limite && <button className="btn ghost" onClick={() => ampliar(limite + pagina)}>
        Mostrar más · {limite} de {lista.length}
      </button>}
    </section>
  );
}
