import { api } from './api';
import type { Lectura } from './estudio';

type Ref={pregunta_id:string;revision_pregunta:string};
type Lugar={tema:number;apartado:string;revision_temario:string};
export type TemaVoz = {
  tema:number; revision_temario:string; apartados:{id:string;nombre:string}[];
  preguntas:(Ref & {apartado:string;local:string;q:string;ctx?:string;op:Record<string,string>;tipo:string})[];
};
export type EstadoVoz = {
  fase:'sin_iniciar'|'activa'|'pausada'|'cerrada';revision:number;sesion_id:string|null;
  segundos_conocidos:number;tramos_sin_duracion:number;
  cursor:(Lugar & {ancla:string;abierta:null|(Ref & {orden:string[];ayuda:string|null})})|null;
  preguntas:(Ref & {pendiente:number;tema:number;ultimo_fallo:number|null})[];siguiente:number|null;
  dudas:{duda_id:string;nota:string;tema:number;apartado:string}[];
  por_tema:{tema:number;autonomas:number;aciertos:number;ayudas:number;explicaciones:number;pendientes:number}[];
  plan:{minutos:number|null;actualizado_at:number|null;tareas:(Lugar & {minutos:number|null})[]};
};

export async function leerVoz(){
  const s=await api.estadoVoz();
  while(s.siguiente!==null){
    const otra=await api.estadoVoz(s.siguiente);
    if(otra.revision!==s.revision)throw Error('Ha cambiado el historial');
    s.preguntas.push(...otra.preguntas);
    s.siguiente=otra.siguiente;
  }
  return s;
}

export function combinada(local:Lectura,servidor:EstadoVoz|null):Lectura{
  if(!servidor?.preguntas.length)return local;
  const vistos=new Set(local.vistos), repetir=new Set(local.repetir);
  for(const p of servidor.preguntas){
    vistos.add(p.pregunta_id);
    if(p.pendiente)repetir.add(p.pregunta_id);
    else repetir.delete(p.pregunta_id);
  }
  return {...local,vistos:[...vistos],repetir:[...repetir]};
}
