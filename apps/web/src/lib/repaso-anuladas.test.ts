import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { evaluable, motivoEnCola } from './repaso';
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

const contenido = (ruta: string) => JSON.parse(readFileSync(new URL('../../../../content/' + ruta, import.meta.url), 'utf8'));

it('aplica las dos anulaciones de la definitiva 2025 A al examen y al banco por tema', () => {
  const examen = contenido('examenes/LI_2025.json');
  expect(examen.fuente_clave).toBe('oficial');
  for (const [parte, tema, id] of [['ej1', '08', 'LI2025-ej1-20'], ['b3', '19', 'LI2025-b3-R02']]) {
    const original = examen.partes[parte].preguntas.find((p: PreguntaExamen) => p.id === id);
    const copia = contenido('contenido/tema_' + tema + '.json').preguntas.find((p: PreguntaTema) => p.ref === id);
    for (const p of [original, copia]) {
      expect(p.anulada).toBe(true);
      expect(p.ok).toBeNull();
      expect(evaluable(p)).toBe(false);
    }
  }
});

it('mantiene la clave histórica sin evaluar normas antiguas en los temas ni en Repaso', () => {
  for (const [tema, id, letra] of [['04', 'LI2007-ej1-ej1-24', 'b'], ['06', 'LI2016-ej1-I-II-15', 'd']]) {
    const copia = contenido('contenido/tema_' + tema + '.json').preguntas.find((p: PreguntaTema) => p.ref === id);
    const original = contenido('examenes/LI_' + id.slice(2, 6) + '.json').partes.ej1.preguntas.find((p: PreguntaExamen) => p.id === id);
    for (const p of [original, copia]) {
      expect(p.ok).toBe(letra);
      expect(p.obsoleta).toBe(true);
      expect(evaluable(p)).toBe(false);
      expect(motivoEnCola(p, { pregunta_id: id, tema: Number(tema), vistas: 1, aciertos: 0, ultima: 0, ts: 1 }, 2)).toBeNull();
    }
  }
  const paga = contenido('examenes/P2027_2.json').partes.ej1.preguntas[7];
  expect(paga.op[paga.ok]).toBe('Los componentes de sueldo y trienios.');
  expect(paga.clave).toBe('practica');
});
