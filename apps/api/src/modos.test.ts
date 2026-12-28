import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import Database from 'better-sqlite3';
import { abrir } from './db.js';
import { crearApp } from './app.js';
import { hashear } from './auth.js';

async function montar(db = abrir(':memory:')) {
  const app = await crearApp({ db, passwordHash: await hashear('secreta'), secreto: 'x'.repeat(40), cookieSegura: false });
  const login = await app.inject({ method: 'POST', url: '/api/login', payload: { password: 'secreta' } });
  const cookie = String(login.headers['set-cookie']).split(';')[0];
  return { app, cookie, db };
}

test('guarda blancos, modo y primera respuesta con letra, y resume la retención', async () => {
  const { app, cookie, db } = await montar();
  const enviar = (items: object[]) => app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items } });
  assert.equal((await enviar([
    { pregunta_id: 'LI2025-ej1-03', tema: 4, elegida: null, acierto: false, origen: 'examen', modo: 'simulacro', ts: 1000 },
    { pregunta_id: 'LI2025-ej1-03', tema: 4, elegida: 'b', acierto: true, origen: 'repaso', modo: 'practica', ts: 2000 },
    { pregunta_id: 'LI2025-ej1-03', tema: 4, elegida: 'b', acierto: true, origen: 'repaso', modo: 'practica', ts: 3000 },
  ])).statusCode, 200);
  const filas = db.prepare('SELECT elegida, blanco, modo, primera FROM respuestas ORDER BY id').all();
  // El blanco (quizá ni se leyó) no es la primera vez: lo es la primera respuesta con letra.
  assert.deepEqual(filas, [
    { elegida: '', blanco: 1, modo: 'simulacro', primera: 0 },
    { elegida: 'b', blanco: 0, modo: 'practica', primera: 1 },
    { elegida: 'b', blanco: 0, modo: 'practica', primera: 0 },
  ]);
  const p = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json();
  const r = p.preguntas[0];
  assert.deepEqual([r.vistas, r.contestadas, r.aciertos, r.ultima, r.blanco, r.racha, r.ts_racha, r.primera, r.ts], [3, 2, 2, 1, 0, 2, 2000, 1, 3000]);
  // Un fallo nuevo corta la racha; una pregunta nunca fallada tiene racha = vistas.
  await enviar([
    { pregunta_id: 'LI2025-ej1-03', tema: 4, elegida: 'c', acierto: false, modo: 'practica', ts: 4000 },
    { pregunta_id: 'otra', tema: 4, elegida: 'a', acierto: true, ts: 10 },
  ]);
  const q = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json().preguntas;
  const porId = Object.fromEntries(q.map((x: any) => [x.pregunta_id, x]));
  assert.deepEqual([porId['LI2025-ej1-03'].racha, porId['LI2025-ej1-03'].ts_racha, porId['LI2025-ej1-03'].ultima], [0, null, 0]);
  assert.deepEqual([porId.otra.racha, porId.otra.ts_racha, porId.otra.primera], [1, 10, 1]);
});

test('un blanco no puede marcarse como acierto y las horas futuras se recortan', async () => {
  const { app, cookie, db } = await montar();
  const mal = await app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items: [{ pregunta_id: 'x', elegida: null, acierto: true }] } });
  assert.equal(mal.statusCode, 400);
  await app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items: [{ pregunta_id: 'x', elegida: 'a', acierto: true, ts: Date.now() + 1e9 }] } });
  const { ts } = db.prepare('SELECT ts FROM respuestas').get() as { ts: number };
  assert.ok(ts <= Date.now());
});

test('el intento guarda modo y límite, y el reintento con el mismo cliente_id no duplica', async () => {
  const { app, cookie } = await montar();
  const cuerpo = { examen_id: 'LI_2025', partes: ['ej1', 'b3'], notas: {}, respuestas: {}, segundos: 60, modo: 'simulacro', limite: 120, cliente_id: 'abcdef123456' };
  const a = (await app.inject({ method: 'POST', url: '/api/intentos', headers: { cookie }, payload: cuerpo })).json();
  const b = (await app.inject({ method: 'POST', url: '/api/intentos', headers: { cookie }, payload: cuerpo })).json();
  assert.equal(a.id, b.id);
  const p = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json();
  assert.equal(p.intentos.length, 1);
  assert.deepEqual([p.intentos[0].modo, p.intentos[0].limite], ['simulacro', 120]);
  const mal = await app.inject({ method: 'POST', url: '/api/intentos', headers: { cookie }, payload: { ...cuerpo, modo: 'otro' } });
  assert.equal(mal.statusCode, 400);
});

test('la migración 3 clasifica las respuestas antiguas sin perder nada', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'tai-v2-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const ruta = join(dir, 'v2.db');
  // Base en versión 2 con datos: se crea con las dos primeras migraciones y se rebaja user_version.
  const previa = abrir(ruta);
  previa.exec(`
    DROP TABLE voz_vinculos; DROP TABLE voz_preguntas; DROP TABLE voz_estado; DROP TABLE voz_eventos;
    DROP INDEX respuestas_cliente; ALTER TABLE respuestas DROP COLUMN cliente_id;
    ALTER TABLE respuestas DROP COLUMN primera; ALTER TABLE respuestas DROP COLUMN modo; ALTER TABLE respuestas DROP COLUMN blanco;
    DROP INDEX intentos_cliente; ALTER TABLE intentos DROP COLUMN cliente_id; ALTER TABLE intentos DROP COLUMN limite; ALTER TABLE intentos DROP COLUMN modo;
    PRAGMA user_version = 2;
    INSERT INTO respuestas (id, pregunta_id, tema, elegida, acierto, origen, ts, usuario_id) VALUES
      (1, 'p1', 15, 'a', 0, 'test', 10, 1), (2, 'p1', 15, 'b', 1, 'repaso', 20, 1), (3, 'p2', 4, 'c', 1, 'examen', 30, 1), (4, 'p1', 15, 'a', 1, 'test', 5, 2);
    INSERT INTO intentos (id, examen_id, partes, notas, respuestas, segundos, ts, usuario_id) VALUES (9, 'LI_2024', '["ej1"]', '{}', '{}', 5, 1, 1);
  `);
  previa.close();
  const comprobacion = new Database(ruta);
  assert.equal(comprobacion.pragma('user_version', { simple: true }), 2);
  comprobacion.close();

  const db = abrir(ruta);
  assert.equal(db.pragma('user_version', { simple: true }), 5);
  assert.deepEqual(db.prepare('SELECT id, blanco, modo, primera FROM respuestas ORDER BY id').all(), [
    { id: 1, blanco: 0, modo: 'practica', primera: 1 },
    { id: 2, blanco: 0, modo: 'practica', primera: 0 },
    { id: 3, blanco: 0, modo: null, primera: 1 },
    { id: 4, blanco: 0, modo: 'practica', primera: 1 },
  ]);
  assert.deepEqual(db.prepare('SELECT id, modo, limite, cliente_id FROM intentos').all(), [{ id: 9, modo: null, limite: null, cliente_id: null }]);
  const { app, cookie } = await montar(db);
  const p = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json();
  assert.equal(p.preguntas.length, 2);
  assert.equal(p.intentos[0].modo, null);
});

test('reintentar un lote con los mismos cliente_id no duplica respuestas', async () => {
  const { app, cookie, db } = await montar();
  const items = [
    { pregunta_id: 'p1', elegida: 'a', acierto: true, ts: 10, cliente_id: 'lote-1:p1' },
    { pregunta_id: 'p2', elegida: null, acierto: false, ts: 10, cliente_id: 'lote-1:p2' },
  ];
  const a = (await app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items } })).json();
  const b = (await app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items } })).json();
  assert.deepEqual([a.n, b.n], [2, 0]);
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM respuestas').get() as { n: number }).n, 2);
});

test('la primera exposición se decide por la hora aunque las respuestas lleguen desordenadas', async () => {
  const { app, cookie } = await montar();
  const enviar = (items: object[]) => app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items } });
  await enviar([{ pregunta_id: 'm', elegida: 'a', acierto: true, ts: 5000 }]);
  await enviar([{ pregunta_id: 'm', elegida: 'b', acierto: false, ts: 1000 }]);
  const p = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json().preguntas[0];
  assert.deepEqual([p.primera, p.ultima], [0, 1]);
});

test('una escritura de otra cuenta (cabecera distinta de la sesión) se rechaza como sesión perdida', async () => {
  const { app, cookie, db } = await montar();
  const r = await app.inject({
    method: 'POST', url: '/api/respuestas', headers: { cookie, 'x-estudia-usuario': 'nosa' },
    payload: { items: [{ pregunta_id: 'x', elegida: 'a', acierto: true }] },
  });
  assert.equal(r.statusCode, 401);
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM respuestas').get() as { n: number }).n, 0);
  const ok = await app.inject({
    method: 'POST', url: '/api/respuestas', headers: { cookie, 'x-estudia-usuario': 'laya92' },
    payload: { items: [{ pregunta_id: 'x', elegida: 'a', acierto: true }] },
  });
  assert.equal(ok.statusCode, 200);
});

test('un límite con decimales se redondea y la hora del intento es la del examen', async () => {
  const { app, cookie } = await montar();
  const r = await app.inject({ method: 'POST', url: '/api/intentos', headers: { cookie }, payload: { examen_id: 'LI_2025', partes: ['ej1'], notas: {}, respuestas: {}, limite: 1.5, ts: 1234 } });
  assert.equal(r.statusCode, 200);
  const p = (await app.inject({ url: '/api/progreso', headers: { cookie } })).json();
  assert.deepEqual([p.intentos[0].limite, p.intentos[0].ts], [2, 1234]);
});

test('una pregunta con solo blancos no está contestada, y un blanco antiguo que llega tarde no quita la primera', async () => {
  const { app, cookie } = await montar();
  const enviar = (items: object[]) => app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie }, payload: { items } });
  await enviar([{ pregunta_id: 'b1', elegida: null, acierto: false, ts: 500 }]);
  await enviar([{ pregunta_id: 'b2', elegida: 'a', acierto: true, ts: 2000 }]);
  await enviar([{ pregunta_id: 'b2', elegida: null, acierto: false, ts: 1000 }]);
  const q = Object.fromEntries((await app.inject({ url: '/api/progreso', headers: { cookie } })).json().preguntas.map((x: any) => [x.pregunta_id, x]));
  assert.deepEqual([q.b1.vistas, q.b1.contestadas, q.b1.primera, q.b1.blanco], [1, 0, null, 1]);
  assert.deepEqual([q.b2.vistas, q.b2.contestadas, q.b2.primera], [2, 1, 1]);
});

test('una tarjeta no se pisa con una calificación más antigua que llega tarde', async () => {
  const { app, cookie, db } = await montar();
  const poner = (vence: number, ts?: number) => app.inject({ method: 'PUT', url: '/api/srs/t1', headers: { cookie },
    payload: { tema: 1, facilidad: 2.5, intervalo: 1, repeticiones: 1, vence, ts } });
  assert.equal((await poner(5000, Date.now() - 1000)).statusCode, 200);
  await poner(1000, Date.now() - 1e6);
  assert.equal((db.prepare('SELECT vence FROM srs').get() as { vence: number }).vence, 5000);
  await poner(7000);
  assert.equal((db.prepare('SELECT vence FROM srs').get() as { vence: number }).vence, 7000);
});

test('las horas del dispositivo se corrigen con su desfase: un reloj atrasado no pierde un repaso posterior', async () => {
  const { app, cookie, db } = await montar();
  const poner = (vence: number, ts: number, hora: number) => app.inject({ method: 'PUT', url: '/api/srs/t1',
    headers: { cookie, 'x-estudia-hora': String(hora) }, payload: { tema: 1, facilidad: 2.5, intervalo: 1, repeticiones: 1, vence, ts } });
  const ahora = Date.now();
  // Portátil en hora: califica hace 2 minutos.
  await poner(5000, ahora - 120_000, ahora);
  // Móvil 5 minutos atrasado: califica ahora mismo (para él son las «ahora - 5 min»).
  await poner(9000, ahora - 300_000, ahora - 300_000);
  const f = db.prepare('SELECT vence, ts FROM srs').get() as { vence: number; ts: number };
  assert.equal(f.vence, 9000);
  assert.ok(Math.abs(f.ts - ahora) < 5000);
  // Y una respuesta guardada sin conexión en ese móvil conserva su momento real.
  await app.inject({ method: 'POST', url: '/api/respuestas', headers: { cookie, 'x-estudia-hora': String(ahora - 300_000) },
    payload: { items: [{ pregunta_id: 'p', elegida: 'a', acierto: true, ts: ahora - 300_000 - 60_000 }] } });
  const r = db.prepare('SELECT ts FROM respuestas').get() as { ts: number };
  assert.ok(Math.abs(r.ts - (ahora - 60_000)) < 5000);
});

test('un original y su copia comparten primera respuesta y racha sin editar la exportación', async () => {
  const { app, cookie, db } = await montar();
  try {
    const ids = ['P2027_1-ej1-01', 'LI2007-ej1-ej1-04'];
    const r = await app.inject({method:'POST', url:'/api/respuestas', headers:{cookie}, payload:{
      items: ids.map((pregunta_id, i) => ({pregunta_id, tema:1, elegida:i?'b':'a', acierto:!!i, ts:1000+i}))
    }});
    assert.equal(r.statusCode, 200);
    const p = await app.inject({method:'GET', url:'/api/progreso', headers:{cookie}});
    assert.equal(p.statusCode, 200);
    const xs=p.json().preguntas;
    assert.equal(xs.length,1);
    assert.deepEqual([xs[0].pregunta_id,xs[0].vistas,xs[0].primera,xs[0].ultima], [ids[1],2,0,1]);
    assert.equal(db.prepare('SELECT DISTINCT pregunta_id FROM respuestas').all().length,2);
  } finally { await app.close(); db.close(); }
});
