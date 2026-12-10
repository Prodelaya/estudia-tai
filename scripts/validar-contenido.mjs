// Comprueba que el contenido de content/ es coherente antes de desplegar: JSON válido, 4 opciones,
// clave en a-d (o null si anulada), ids únicos, refs que existen en los exámenes, imágenes presentes,
// históricas idénticas a su pregunta de examen, sin restos del PDF, y criterios de corte bien formados. Avisa (sin
// fallar) de opciones sospechosamente largas.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, RESTOS, diferencias, leer, preguntasDeExamen } from './historicas.mjs';

const errores = [];
const avisos = [];
const sospechosas = [];
const LETRAS = ['a', 'b', 'c', 'd'];
const examen = preguntasDeExamen();

function revisarPregunta(q, donde) {
  if (!q.q?.trim()) errores.push(`${donde}: enunciado vacío`);
  for (const l of LETRAS) if (typeof q.op?.[l] !== 'string' || !q.op[l].trim()) errores.push(`${donde}: falta la opción ${l}`);
  if (q.ok === null || q.ok === undefined) { if (!q.anulada) errores.push(`${donde}: sin clave y no anulada`); }
  else if (!LETRAS.includes(q.ok)) errores.push(`${donde}: clave «${q.ok}» fuera de a-d`);
  for (const m of `${q.q} ${q.ctx ?? ''} ${q.ctx2 ?? ''}`.matchAll(/\[\[img:([\w.-]+)\]\]/g))
    if (!existsSync(join(RAIZ, 'img', m[1]))) errores.push(`${donde}: falta la imagen ${m[1]}`);
  for (const [campo, texto] of [['enunciado', q.q], ...LETRAS.map(l => [`opción ${l}`, q.op?.[l] ?? ''])])
    for (const r of RESTOS) if (r.test(texto)) errores.push(`${donde}: resto del PDF en ${campo} (${texto.match(r)[0]})`);
  // Una opción mucho más larga que las demás suele ser texto del PDF pegado (pie, contexto de la siguiente pregunta).
  const largos = LETRAS.map(l => q.op?.[l]?.length ?? 0);
  const [mayor, segunda] = [...largos].sort((a, b) => b - a);
  if (mayor > 150 && mayor > 3 * segunda) sospechosas.push(`${donde}: la opción ${LETRAS[largos.indexOf(mayor)]} es mucho más larga que las demás; comprueba que no arrastra texto del PDF`);
}

function revisarCriterio(c, donde) {
  if (typeof c.corte_directa !== 'number' || c.corte_directa <= 0) errores.push(`${donde}: corte_directa debe ser un número positivo`);
  if (!c.fuente?.trim()) errores.push(`${donde}: criterio sin fuente`);
  if (typeof c.oficial !== 'boolean') errores.push(`${donde}: criterio sin «oficial»`);
  if (c.transformacion_lineal && !c.oficial) errores.push(`${donde}: transformación sin fuente oficial`);
}

const temas = leer('temas.json');
// Programa del BOE de 2026: 34 temas, por bloques. El número interno (n) se conserva; boe es la etiqueta visible.
const TEMAS_BLOQUE = { I: 9, II: 6, III: 9, IV: 10 };
const boes = new Set();
for (const t of temas) {
  const m = /^(I|II|III|IV)\.(\d+)$/.exec(t.boe ?? '');
  if (!m) errores.push(`tema ${t.n}: falta «boe» o no tiene la forma «III.7»`);
  else {
    if (m[1] !== t.bloque) errores.push(`tema ${t.n}: boe ${t.boe} no es del bloque ${t.bloque}`);
    if (Number(m[2]) < 1 || Number(m[2]) > TEMAS_BLOQUE[m[1]]) errores.push(`tema ${t.n}: el bloque ${m[1]} no tiene tema ${m[2]}`);
    if (boes.has(t.boe)) errores.push(`tema ${t.n}: boe ${t.boe} repetido`);
    boes.add(t.boe);
  }
  for (const c of ['test_2027', 'sup_2027', 'pts_2027'])
    if (typeof t[c] !== 'number' || t[c] < 0) errores.push(`tema ${t.n}: falta «${c}» o no es un número ≥ 0`);
  if (t.novedad !== undefined && !String(t.novedad).trim()) errores.push(`tema ${t.n}: «novedad» vacía`);
}
const PARTES = ['ej1', 'ej1_iv', 'b3', 'b4', 'b23'];
const FORMATOS = ['antiguo', '2027'];
const idsExamen = new Set();
const indice = leer('examenes/index.json');
for (const e of indice) {
  const ex = leer(`examenes/${e.id}.json`);
  if (ex.formato !== undefined && !FORMATOS.includes(ex.formato)) errores.push(`${e.id}: formato «${ex.formato}» desconocido`);
  if ('b23' in ex.partes && ex.formato !== '2027') errores.push(`${e.id}: un supuesto II+III (b23) solo existe en exámenes con formato 2027`);
  for (const p of Object.keys(ex.partes)) if (!PARTES.includes(p)) errores.push(`${e.id}: parte «${p}» desconocida`);
  for (const p of e.partes) if (!(p in ex.partes)) errores.push(`${e.id}: el índice cita la parte ${p}, que el examen no tiene`);
  for (const [p, parte] of Object.entries(ex.partes)) {
    for (const m of (parte.contexto ?? '').matchAll(/\[\[img:([\w.-]+)\]\]/g))
      if (!existsSync(join(RAIZ, 'img', m[1]))) errores.push(`${e.id}/${p}: falta la imagen ${m[1]}`);
    if (parte.criterio) revisarCriterio(parte.criterio, `${e.id}/${p}`);
    for (const q of parte.preguntas) {
      if (idsExamen.has(q.id)) errores.push(`id de examen repetido: ${q.id}`);
      idsExamen.add(q.id);
      revisarPregunta(q, q.id);
    }
  }
}

// Cada origen (año, parte, número, reserva, convocatoria) nombra una sola pregunta: la etiqueta que ve el opositor
// no puede señalar dos preguntas distintas. Una histórica sin ref cuyo origen es una pregunta de examen debe
// enlazarse (ref) o corregir su origen.
const claveOrigen = o => JSON.stringify([o.anio, o.parte, o.n, Boolean(o.reserva), o.conv === 'extraordinaria' || o.conv === 'ext']);
const duenoOrigen = new Map();
for (const [id, q] of examen) duenoOrigen.set(claveOrigen(q.origen_vista), id);

let totales = { preguntas: 0, tarjetas: 0 };
for (const t of temas) {
  const f = `contenido/tema_${String(t.n).padStart(2, '0')}.json`;
  if (!existsSync(join(RAIZ, 'lecciones', `tema_${String(t.n).padStart(2, '0')}.md`))) errores.push(`tema ${t.n}: falta la lección`);
  if (!existsSync(join(RAIZ, f))) { avisos.push(`tema ${t.n}: sin contenido todavía`); continue; }
  const c = leer(f);
  const ids = new Set();
  for (const q of c.preguntas) {
    if (ids.has(q.id)) errores.push(`${f}: id repetido ${q.id}`);
    ids.add(q.id);
    revisarPregunta(q, `${f} ${q.id}`);
    if (!['historica', 'variante', 'nueva'].includes(q.tipo)) errores.push(`${f} ${q.id}: tipo «${q.tipo}»`);
    if (q.estilo !== undefined && q.estilo !== 'supuesto') errores.push(`${f} ${q.id}: estilo «${q.estilo}» desconocido`);
    if (q.estilo === 'supuesto' && !q.ctx?.trim()) errores.push(`${f} ${q.id}: una pregunta de estilo supuesto necesita su enunciado en ctx`);
    if (q.ref && !idsExamen.has(q.ref)) errores.push(`${f} ${q.id}: ref ${q.ref} no existe en los exámenes`);
    if (q.ref && examen.has(q.ref)) {
      const d = diferencias(q, examen.get(q.ref));
      if (d.length) errores.push(`${f} ${q.id}: distinta de ${q.ref} en ${d.join(', ')} (node scripts/sincronizar-historicas.mjs)`);
    }
    if (q.tipo === 'historica' && q.origen) {
      const k = claveOrigen(q.origen), quien = q.ref ?? q.id, dueno = duenoOrigen.get(k);
      if (dueno && dueno !== quien) errores.push(`${f} ${q.id}: su origen (${k}) es el de ${dueno}${q.ref ? '' : '; enlázala con ref o corrige el origen'}`);
      else duenoOrigen.set(k, quien);
    }
    if (!q.explicacion?.trim()) avisos.push(`${f} ${q.id}: sin explicación`);
  }
  for (const k of c.tarjetas) {
    if (ids.has(k.id)) errores.push(`${f}: id repetido ${k.id}`);
    ids.add(k.id);
    if (!k.anverso?.trim() || !k.reverso?.trim()) errores.push(`${f} ${k.id}: tarjeta incompleta`);
  }
  totales.preguntas += c.preguntas.length;
  totales.tarjetas += c.tarjetas.length;
}

// Las opciones sospechosas se listan todas: son pocas y cada una hay que mirarla.
for (const a of sospechosas) console.warn('aviso:', a);
for (const a of avisos.slice(0, 30)) console.warn('aviso:', a);
if (avisos.length > 30) console.warn(`… y ${avisos.length - 30} avisos más`);
for (const e of errores) console.error('ERROR:', e);
console.log(`${indice.length} exámenes (${idsExamen.size} preguntas), ${totales.preguntas} preguntas por tema, ${totales.tarjetas} tarjetas.`);
process.exit(errores.length ? 1 : 0);
