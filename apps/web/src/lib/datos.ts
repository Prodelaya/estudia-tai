import type { ContenidoTema, Examen, ExamenIndice, PreguntaExamen, PreguntaTema, PreguntaVista, Tema } from './tipos';

export interface Fuentes {documentos:Record<string,{url:string;sha256:string}>;claves:Record<string,[string,Letra|null]>}
import type { Letra } from './tipos';
const cache = new Map<string, Promise<unknown>>();

function cargar<T>(ruta: string, como: 'json' | 'text' = 'json'): Promise<T | null> {
  if (!cache.has(ruta)) {
    const p = fetch(`/data/${ruta}`, { credentials: 'same-origin' })
      .then(r => (r.ok ? (como === 'json' ? r.json() : r.text()) : null))
      .catch(() => null);
    // Un fallo (red, 404, sesión) no se queda en caché: la próxima vez se vuelve a pedir.
    p.then(v => { if (v === null && cache.get(ruta) === p) cache.delete(ruta); });
    cache.set(ruta, p);
  }
  return cache.get(ruta) as Promise<T | null>;
}

const dos = (n: number) => String(n).padStart(2, '0');

export const datos = {
  fuentes: () => cargar<Fuentes>('fuentes.json'),
  temas: () => cargar<Tema[]>('temas.json').then(t => t ?? []),
  leccion: (n: number) => cargar<string>(`lecciones/tema_${dos(n)}.md`, 'text'),
  contenido: (n: number) => cargar<ContenidoTema>(`contenido/tema_${dos(n)}.json`),
  examenes: () => cargar<ExamenIndice[]>('examenes/index.json').then(e => e ?? []),
  examen: (id: string) => cargar<Examen>(`examenes/${id}.json`),
};

const FUENTE: Record<string, string> = { ej1: 'test', ej1_iv: 'test bloque IV', b3: 'supuesto III', b4: 'supuesto IV', b23: 'supuesto II+III' };

/** Nombre del examen tal como lo conoce el opositor: la OEP 2025 se examinó en 2026. */
export const nombreExamen = (anio: number, id: string) => {
  const practica = /^P2027_(\d+)$/.exec(id);
  if (practica) return `Práctica 2027 n.º ${practica[1]}`;
  if (id.startsWith('Control_')) return 'Control inédito ' + id.slice(8);
  return id === 'LI_2025' ? 'Mayo 2026' : id === 'LI_2025ext' ? 'Extraordinario 2026' : `OEP ${anio}`;
};

/** Peso con el que se ordenan y muestran los temas: el del formato de 2026 si está calculado. */
export const pesoTema = (t: { pts: number; pts_2027?: number }) => t.pts_2027 ?? t.pts;

/** Id con el que se guarda el progreso de una pregunta de tema. */
export const idProgreso = (p: PreguntaTema) => p.ref ?? p.id;

/** De supuesto: las históricas del supuesto y las nuevas escritas con ese estilo (llevan enunciado). */
export const esDeSupuesto = (p: Pick<PreguntaTema, 'ctx' | 'estilo'>) => p.estilo === 'supuesto' || !!p.ctx;

/**
 * Etiqueta de una histórica, igual que en el simulacro. En las enlazadas (ref), `origen` lo copia el script de
 * sincronización de la pregunta de examen, así que coincide con ella: año, parte, número y si es reserva.
 */
export function etiquetaHistorica(p: Pick<PreguntaTema, 'origen'>): string | undefined {
  const o = p.origen;
  if (!o) return undefined;
  const id = `LI_${o.anio}${o.conv === 'extraordinaria' || o.conv === 'ext' ? 'ext' : ''}`;
  return `${nombreExamen(o.anio, id)} · ${FUENTE[o.parte] ?? o.parte} · ${o.reserva ? 'reserva ' : ''}${o.n}`;
}

export function desdeTema(p: PreguntaTema, tema: number): PreguntaVista {
  const etiqueta = p.tipo === 'historica' ? etiquetaHistorica(p) : undefined;
  // Una histórica comparte progreso con su pregunta de examen: se identifica por ref cuando existe.
  return { ...p, id: idProgreso(p), tema, etiqueta };
}

export function desdeExamen(q: PreguntaExamen, ex: Examen, parte: string): PreguntaVista {
  const p = ex.partes[parte];
  const clave = q.clave ?? q.fiab ?? p.fuente_clave ?? ex.fuente_clave;
  return {
    id: q.id, identidad: q.de ?? q.id, tema: q.tema, q: q.q, op: q.op, ok: q.ok, anulada: q.anulada, obsoleta: q.obsoleta,
    clave: q.dudosa ? 'claude-dudosa' : clave, ctx: parte === 'ej1' ? null : p.contexto || null, subctx: q.ctx2 ?? q.ctx ?? null,
    explicacion: q.nota_clave,
  };
}

/** Explicaciones de las preguntas de examen: las aporta el contenido por tema (campo ref). */
export async function explicacionesPorRef(): Promise<Map<string, string>> {
  const temas = await datos.temas();
  const mapa = new Map<string, string>();
  const todos = await Promise.all(temas.map(t => datos.contenido(t.n)));
  for (const c of todos) for (const p of c?.preguntas ?? []) if (p.ref && p.explicacion) mapa.set(p.ref, p.explicacion);
  return mapa;
}
