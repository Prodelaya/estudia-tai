import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { colaRepaso } from './colaRepaso';
import type { ContenidoTema, Examen, ResumenPregunta } from './tipos';

function leer<T>(ruta: string): T {
  return JSON.parse(readFileSync(new URL('../../../../content/' + ruta, import.meta.url), 'utf8'));
}

it('una copia obsoleta veta el id de examen sin borrar el fallo ni duplicar otras preguntas', () => {
  const id = 'LI2024-ej1-13';
  const otra = 'LI2024-ej1-14';
  const examen = leer<Examen>('examenes/LI_2024.json');
  const tema = leer<ContenidoTema>('contenido/tema_06.json');
  const copia = tema.preguntas.find(p => p.ref === id)!;
  const original = examen.partes.ej1.preguntas.find(p => p.id === id)!;
  const vigente = tema.preguntas.find(p => p.ref === otra)!;
  const fallo = (pregunta_id: string): ResumenPregunta => Object.freeze({
    pregunta_id, tema: 6, vistas: 1, aciertos: 0, ultima: 0, ts: 1,
  });
  const historial = new Map([[id, fallo(id)], [otra, fallo(otra)]]);
  const antes = [...historial];
  const carga = { examenes: [examen], temas: new Set([6]) };
  const resolver = (...preguntas: ContenidoTema['preguntas']) =>
    colaRepaso({ ...carga, contenidos: [{ ...tema, preguntas }] }, historial, {}, 2);

  expect(original.obsoleta).toBe(false);
  expect(copia.obsoleta).toBe(true);
  expect(resolver().map(p => p.id)).toEqual([id, otra]);
  const resultado = resolver(copia, vigente);
  expect(resultado.map(p => p.id)).toEqual([otra]);
  expect(resultado[0].explicacion).toBe(vigente.explicacion);
  expect(resolver({ ...copia, obsoleta: false }, copia).map(p => p.id)).toEqual([otra]);
  expect([...historial]).toEqual(antes);
  expect(original.obsoleta).toBe(false);
});
