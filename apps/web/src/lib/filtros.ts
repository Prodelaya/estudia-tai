import { esDeSupuesto } from './datos';
import { estricta } from './estudio';
import type { PreguntaTema } from './tipos';

export const TIPOS = ['Todas','Históricas','Literal con plantilla definitiva cotejada','Nuevas','Variantes','Supuestos','Mixto'] as const;
export type Tipo=typeof TIPOS[number];
export const cumple=(p:PreguntaTema,t:Tipo)=>t==='Históricas'?p.tipo==='historica':t===TIPOS[2]?estricta(p):t==='Nuevas'?p.tipo==='nueva':t==='Variantes'?p.tipo==='variante':t==='Supuestos'?esDeSupuesto(p):true;
export const tipoValido=(texto:string|null):texto is Tipo=>TIPOS.some(t=>t===texto);
