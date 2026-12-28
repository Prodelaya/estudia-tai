import { desdeExamen, desdeTema, idProgreso, nombreExamen } from './datos';
import { evaluable, motivoRepaso, type MotivoRepaso } from './repaso';
import type { ContenidoTema, Examen, PreguntaVista, ResumenPregunta } from './tipos';

/** propia: de tus temas, de otro tema o sin tema asignado (null). */
export type Pendiente = PreguntaVista & { motivo: MotivoRepaso; propia: boolean | null };

export function colaRepaso(
  carga: { contenidos: ContenidoTema[]; examenes: Examen[]; temas: ReadonlySet<number> },
  historial: ReadonlyMap<string, ResumenPregunta>,
  nombres: Record<string, string>,
  ahora = Date.now(),
): Pendiente[] {
  // Una copia no evaluable veta el id compartido, incluso si ya se admitió otra.
  // El veto solo dura esta construcción de la cola y no cambia el historial.
  const excluidas = new Set<string>();
  const pendientes = new Map<string, Pendiente>();
  function seleccionar(id: string, pregunta: Pick<PreguntaVista, 'ok' | 'anulada' | 'obsoleta'>) {
    if (!evaluable(pregunta)) {
      excluidas.add(id);
      pendientes.delete(id);
      return null;
    }
    if (excluidas.has(id) || pendientes.has(id)) return null;
    return motivoRepaso(historial.get(id), ahora);
  }

  // Si las dos copias son válidas, se prefiere la explicación del tema.
  for (const c of carga.contenidos) {
    for (const p of c.preguntas) {
      const id = idProgreso(p);
      const motivo = seleccionar(id, p);
      if (motivo) pendientes.set(id, { ...desdeTema(p, c.tema), motivo, propia: true });
    }
  }
  for (const ex of carga.examenes) {
    for (const [parte, datosParte] of Object.entries(ex.partes)) {
      for (const q of datosParte.preguntas) {
        const id = q.de ?? q.id;
        const motivo = seleccionar(id, q);
        if (!motivo) continue;
        const propia = q.tema === null ? null : carga.temas.has(q.tema);
        pendientes.set(id, {
          ...desdeExamen(q, ex, parte), id, motivo, propia,
          etiqueta: `${nombreExamen(ex.anio, ex.id)} · ${nombres[parte] ?? parte} · ${q.reserva ? 'reserva ' : ''}${q.n}${q.tema === null ? ' · sin tema asignado' : ` · tema ${q.tema}${propia ? '' : ' · fuera de tus temas'}`}`,
        });
      }
    }
  }
  return [...pendientes.values()];
}
