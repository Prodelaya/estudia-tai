import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import identidades from './identidades.json' with { type: 'json' };

const sello = (valor: unknown) => createHash('sha256').update(JSON.stringify(valor)).digest('hex');
const alias = new Map<string,string>(Object.entries(identidades));
type Pregunta = {
  ref?:string; id:string; epigrafe?:string; ok?:string; anulada?:boolean; obsoleta?:boolean;
  q:string; op:Record<string,string>; ctx?:string; tipo:string;
};

export function leerTema(raiz:string, tema:number) {
  const archivo = 'tema_' + String(tema).padStart(2,'0');
  const leer = (p:string) => readFileSync(resolve(raiz,p),'utf8');
  const indice = JSON.parse(leer('tutor/' + archivo + '.json'));
  const leccion = leer('lecciones/' + archivo + '.md');
  const banco = JSON.parse(leer('contenido/' + archivo + '.json'));
  if (indice.tema !== tema || banco.tema !== tema) throw Error('Tema incoherente');
  const apartado = (nombre:string) => 't' + tema + '-' + sello(nombre).slice(0,16);
  const titulos = new Set<string>(indice.indice.map((f:[number,string])=>f[1]));
  for (const a of indice.apartados) titulos.add(a.nombre);
  const id = (p:Pregunta) => alias.get(p.ref ?? p.id) ?? p.ref ?? p.id;
  const lista:Pregunta[] = banco.preguntas;
  const retiradas = new Set(lista.filter(p=>p.anulada || p.obsoleta || !p.ok).map(id));
  const usadas = new Set<string>();
  const preguntas = lista.flatMap(p=>{
    const pregunta_id=id(p);
    if (retiradas.has(pregunta_id) || usadas.has(pregunta_id)) return [];
    usadas.add(pregunta_id);
    const nombre=p.epigrafe?.trim() || 'General';
    titulos.add(nombre);
    return [{pregunta_id, local:p.id, apartado:apartado(nombre), tipo:p.tipo, q:p.q, op:p.op,
      ctx:p.ctx, revision_pregunta:sello([pregunta_id,p.q,p.ctx,p.op,p.ok]), ok:p.ok}];
  });
  const apartados=[...titulos].map(nombre=>({id:apartado(nombre),nombre}));
  const revision_temario=sello([indice,leccion,preguntas.map(p=>p.revision_pregunta)]);
  return {tema,revision_temario,apartados,preguntas};
}

export type Catalogo = ReturnType<typeof leerTema>;
