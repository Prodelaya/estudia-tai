import type { NotaParte } from './tipos';
import { fmt } from './correccion';

const directa=(n:NotaParte)=>n.a-n.e/3;
const r2=(n:number)=>Math.round(n*100)/100;
export function transformar(d:number,m:number,n:number,escala=50) {
  if(!(n>m&&m>0))throw Error('Baremo no válido');
  const x=Math.max(0,Math.min(n,d));
  return r2(escala/2*(x<m?x/m:1+(x-m)/(n-m)));
}
export function evaluarConvocatoria(id:string, notas:Record<string,NotaParte>,cupo=false):string[] {
  const t=notas.ej1,s=notas.b23??notas.b3??notas.b4;
  const partes=Object.entries(notas).map(([p,n])=>(p==='ej1'?'Test':'Supuesto')+' · '+fmt(directa(n))+' netas de '+n.n);
  if(id.startsWith('P2027')||id.startsWith('Control_')){
    partes.push('Ensayo II + III. El corte directo lo fijará la Comisión. Las dos partes son eliminatorias.');
    if(t&&s)partes.push('Margen frente a objetivos de práctica de 40 y 13 netas · '+fmt(directa(t)-40)+' y '+fmt(directa(s)-13)+'.');
    if(id.startsWith('Control_'))partes.push(t?.inedito&&s?.inedito?'Primera medición completa.':'Fuera del diagnóstico. Es un reintento o no se cumplen las condiciones de control.');
    return partes;
  }
  if(id==='LI_2022'||id==='LI_2024'){
    if(!t||!s)return [...partes,'Para la nota histórica conjunta se necesitan las dos partes.'];
    const d=directa(t)+4*directa(s);
    return [...partes,'Baremo histórico conjunto · test + 4 × supuesto = '+fmt(d)+'/160. Mínimo 48. Transformada estimada '+fmt(transformar(d,48,160,100))+'/100. '+(d>=48?'Alcanza el mínimo.':'Bajo el mínimo.')];
  }
  if(id==='LI_2025'||id==='LI_2025ext'){
    const m=cupo?6:9.67;
    partes.push('CPS 2025 · '+(cupo?'norma común 13':'sistema general')+' · cortes 24 y '+fmt(m)+'. Se comparan directas a dos decimales. Resultado orientativo.');
    if(t)partes.push('Test transformado · '+fmt(transformar(r2(directa(t)),24,80))+'/50.');
    if(!t||r2(directa(t))<24)return [...partes,t?'No alcanza el mínimo del test. El supuesto solo sirve de práctica.':'Falta el test para evaluar el supuesto.'];
    if(s)partes.push('Supuesto transformado · '+fmt(transformar(r2(directa(s)),m,20))+'/50. '+(r2(directa(s))>=m?'Alcanza ambos mínimos.':'No alcanza el mínimo del supuesto.'));
    return partes;
  }
  const reglas:Record<string,number[][]>={LI_2015:[[61.67,52.67,98]],LI_2016:[[52.67,48,100],[18,12.67,40]],LI_2017:[[32.33,30,100]]};
  const r=reglas[id];
  if(r) [t,s].forEach((n,i)=>{
    if(!n)return;
    const c=r[i],nombre=i?'Segundo ejercicio':'Primer ejercicio';
    if(!c||n.n!==c[2]){partes.push(nombre+' · sin baremo completo verificado.');return;}
    const corte=c[+cupo],d=r2(directa(n));
    partes.push(nombre+' · mínimo '+fmt(corte)+' ('+(cupo?'reserva':'general')+'). '+(d>=corte?'Alcanza el mínimo.':'Bajo el mínimo.'));
  });
  else partes.push('Archivo histórico. Sin baremo verificado para esta edición. Solo se indica el rendimiento de práctica.');
  return partes;
}
