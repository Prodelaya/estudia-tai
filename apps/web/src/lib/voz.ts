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
  nombre_apartado:string|null;
  cursor:(Lugar & {ancla:string;abierta:null|(Ref & {orden:string[];ayuda:string|null})})|null;
  preguntas:(Ref & {pendiente:number;tema:number;ultimo_fallo:number|null})[];siguiente:number|null;
  dudas:{duda_id:string;nota:string;tema:number;apartado:string}[];
  por_tema:{tema:number;autonomas:number;aciertos:number;ayudas:number;explicaciones:number;pendientes:number}[];
  plan:{minutos:number|null;actualizado_at:number|null;tareas:(Lugar & {minutos:number|null;nombre:string|null})[]};
};

export async function leerVoz(cuenta:string){
  const s=await api.estadoVoz(cuenta);
  while(s.siguiente!==null){
    const otra=await api.estadoVoz(cuenta,s.siguiente);
    if(otra.revision!==s.revision)throw Error('Ha cambiado el historial');
    s.preguntas.push(...otra.preguntas);
    s.siguiente=otra.siguiente;
  }
  return s;
}

export function lecturaCuenta(preguntas:Pick<EstadoVoz['preguntas'][number],'pregunta_id'|'pendiente'>[]):Lectura {
  return {vistos:preguntas.map(p=>p.pregunta_id),repetir:preguntas.filter(p=>p.pendiente).map(p=>p.pregunta_id)};
}
export type Acceso='ninguno'|'leer'|'guardar';
export type Vinculo={disponible:false}|{disponible:true;dispositivo:string;acceso:Acceso;expira:number|null};
