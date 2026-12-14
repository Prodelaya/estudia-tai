import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { motivoEnCola } from './repaso';
import type { PreguntaExamen, PreguntaTema, ResumenPregunta } from './tipos';

it('excluye las tres anuladas de 2024 A aunque se hubieran fallado antes de la definitiva', () => {
  const falladas = ['LI2024-ej1-22', 'LI2024-ej1-51', 'LI2024-ej1-70'];
  const cola: string[] = [];
  const examen = new URL('../../../../content/examenes/LI_2024.json', import.meta.url);
  const test: PreguntaExamen[] = JSON.parse(readFileSync(examen, 'utf8')).partes.ej1.preguntas;
  const copias = new Set<string>();
  for (const q of test) {
    if (!falladas.includes(q.id)) continue;
    copias.add(q.id);
    const historial: ResumenPregunta = {
      pregunta_id: q.id, tema: q.tema, vistas: 1, aciertos: 0, ultima: 0, ts: 1,
    };
    if (motivoEnCola(q, historial, 2)) cola.push(q.id);
  }
  expect([...copias].sort()).toEqual(falladas);
  const encontradas = new Set<string>();
  for (const tema of [11, 22, 29]) {
    const ruta = new URL(`../../../../content/contenido/tema_${tema}.json`, import.meta.url);
    const preguntas: PreguntaTema[] = JSON.parse(readFileSync(ruta, 'utf8')).preguntas;
    for (const p of preguntas) {
      if (!p.ref || !falladas.includes(p.ref)) continue;
      encontradas.add(p.ref);
      const historial: ResumenPregunta = Object.freeze({
        pregunta_id: p.ref, tema, vistas: 1, aciertos: 0, ultima: 0, ts: 1,
      });
      if (motivoEnCola(p, historial, 2)) cola.push(p.ref);
      expect(historial.vistas).toBe(1);
    }
  }
  expect(encontradas.has(falladas[0])).toBe(true);
  expect(encontradas.has(falladas[2])).toBe(true);
  expect(cola).toEqual([]);
});

it('solo devuelve al repaso una pregunta contestable con progreso pendiente', () => {
  const fallo: ResumenPregunta = { pregunta_id: 'p', tema: 1, vistas: 1, aciertos: 0, ultima: 0, ts: 1 };
  expect(motivoEnCola({ ok: 'a', anulada: true }, fallo, 2)).toBeNull();
  expect(motivoEnCola({ ok: null }, fallo, 2)).toBeNull();
  expect(motivoEnCola({ ok: 'a' }, fallo, 2)).toBe('fallada');
  expect(motivoEnCola({ ok: 'a' }, undefined, 2)).toBeNull();
});
