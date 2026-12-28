// Validamos una copia y rechazamos cualquier coerción o borrado de campos de Ajv.
import type { FastifyRequest } from 'fastify';
import { isDeepStrictEqual } from 'node:util';

const texto = (maxLength:number) => ({type:'string',minLength:1,maxLength,pattern:'\\S'});
const numero = (minimum:number, maximum=Number.MAX_SAFE_INTEGER) => ({type:'integer',minimum,maximum});
const objeto = (properties:Record<string,unknown>,required=Object.keys(properties)) =>
  ({type:'object',additionalProperties:false,properties,required});
const opcional = (s:{type:string}) => ({...s,type:[s.type,'null']});
const id = {type:'string',pattern:'^[a-zA-Z0-9_-]{8,100}$'};
const sello = {type:'string',pattern:'^[a-f0-9]{64}$'};
const ref = {pregunta_id:texto(120),revision_pregunta:sello};
const lugar = {tema:numero(1,34),apartado:texto(80),revision_temario:sello};
const letra = {type:'string',enum:['a','b','c','d']};
const abierta = objeto({...ref,orden:{type:'array',minItems:4,maxItems:4,uniqueItems:true,items:letra},ayuda:opcional(texto(240))});
const cursor = objeto({...lugar,ancla:texto(400),abierta:opcional(abierta)});
const tiempo = objeto({segundos_efectivos:opcional(numero(0,86400))});
const tipos = {
  inicio:cursor, cursor_actualizado:cursor, pausa:tiempo, cierre:tiempo, reanudar:objeto({}),
  respuesta_autonoma:objeto({...ref,elegida:letra}),
  respuesta_con_ayuda:objeto({...ref,elegida:letra,ayuda:texto(240)}),
  explicacion_sin_respuesta:objeto(ref),
  duda_abierta:objeto({duda_id:id,nota:texto(500)}), duda_resuelta:objeto({duda_id:id}),
  pendiente_reabierto:objeto({...lugar,...ref}),
  plan_actualizado:objeto({minutos:opcional(numero(1,480)),tareas:{type:'array',maxItems:20,items:objeto({...lugar,minutos:opcional(numero(1,480))})}}),
};
export type Tipo = keyof typeof tipos;
export type Ref = {pregunta_id:string;revision_pregunta:string};
export type Lugar = {tema:number;apartado:string;revision_temario:string};
export type Cursor = Lugar & {ancla:string;abierta:null | (Ref & {orden:string[];ayuda:string|null})};
export type Plan = {minutos:number|null;tareas:(Lugar & {minutos:number|null})[]};
export type Evento = {version:1;cliente_id:string;sesion_id:string;tipo:Tipo;revision_esperada:number;cliente_at?:number;
  payload:Cursor & Ref & Plan & {elegida:string;ayuda:string;duda_id:string;nota:string;segundos_efectivos:number|null}};
const esquemas = new Map(Object.entries(tipos).map(([tipo,payload])=>[tipo,objeto({
  version:{type:'integer',const:1},cliente_id:id,sesion_id:id,tipo:{const:tipo,type:'string'},
  revision_esperada:numero(0),cliente_at:numero(0,8640000000000000),payload
},['version','cliente_id','sesion_id','tipo','revision_esperada','payload'])]));

export function validar(req:FastifyRequest, valor:unknown):valor is Evento {
  const tipo=(valor as Evento|null)?.tipo;
  const schema=esquemas.get(tipo!);
  if (!schema) return false;
  const copia=structuredClone(valor);
  return !!req.compileValidationSchema(schema,'body')(copia) && isDeepStrictEqual(copia,valor);
}
