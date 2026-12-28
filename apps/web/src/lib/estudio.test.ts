import { describe, expect, it } from 'vitest';
import { aptas, estadistica, coincideTema, partesRecientes, plan, prioridad, retenida, type Ficha } from './estudio';
import { estimar, formato, type Cohorte } from './probabilidad';
import { evaluarConvocatoria, transformar } from './baremo';
import type { Intento, NotaParte, PreguntaTema, ResumenPregunta } from './tipos';

const original:PreguntaTema={id:'local',ref:'real',tipo:'historica',epigrafe:'HTML',q:'?',op:{a:'1',b:'2',c:'3',d:'4'},ok:'a',clave:'oficial',texto:'literal',explicacion:'Una',origen:{anio:2025,parte:'ej1',n:1}};
const tema:Ficha={n:21,bloque:'III',titulo:'Web',horas:1,palabras:200,preg_test:1,preg_sup3:1,pts:5,sup_2027:4,test_2027:2,banco:{tema:21,preguntas:[original],tarjetas:[]}};
const hora=3600*1000;
const acierto:ResumenPregunta={pregunta_id:'real',tema:21,vistas:2,aciertos:2,primera:1,ultima:1,racha:2,ts_racha:0,ts:24*hora};
const nota=(a:number,n:number,e=0):NotaParte=>({a,n,e,b:n-a-e,nota:a*50/n,neta:a-e/3,inedito:true});
const control:Intento={id:1,examen_id:'Control_1',partes:['ej1','b23'],modo:'simulacro',limite:120,notas:{ej1:nota(45,80),b23:nota(9,20)},ts:10,segundos:7050};

describe('Evidencia de aprendizaje',()=>{
 it('excluye las retiradas y consolida la referencia',()=>{
   const p=(id:string)=>({...original,id,ref:id});
   const preguntas=[original,{...original,id:'otra'},{...p('x'),anulada:true},{...p('y'),obsoleta:true},{...p('z'),ok:null}];
   expect(aptas({...tema.banco,preguntas})).toEqual([original]);
 });
 it('solo contabiliza originales ordinarias de clave definitiva para estimar la distribución reciente',()=>{
   const s=estadistica([original,{...original,origen:{...original.origen!,reserva:true}},{...original,clave:'oficial-provisional'},{...original,texto:'reformulado'},{...original,origen:{anio:2016,parte:'ej1',n:1}}],new Map());
   expect([s.reales,s.estrictas,s.reservas,s.test]).toEqual([5,3,1,1]);
 });
 it('encuentra el número exacto, el título y los apartados sin depender de acentos',()=>{
   for (const q of ['21','Tema 21','T21','Web','PAGINACION']) expect(coincideTema(tema,['Paginación'],q)).toBe(true);
   expect(coincideTema(tema,['Paginación'],'2')).toBe(false);
 });
 it('solo considera los intentos del banco para ajustar la prioridad',()=>{
   const base=prioridad([tema],new Map(),[])[0];
   expect(base.s).toMatchObject({vistas:0,fallos:0,aciertos:0,primeros:0,seguras:0});
   const fallo:ResumenPregunta={...acierto,primera:0,ultima:0,aciertos:0,racha:0};
   const conError=prioridad([tema],new Map([['real',fallo]]),[])[0];
   expect(conError.s.fallos).toBe(1);
   expect(conError.valor).toBeGreaterThan(base.valor);
 });
 it('exige días distintos con separación suficiente y caducidad',()=>{
   expect(retenida(acierto,24*hora)).toBe(true);
   expect(retenida({...acierto,ts_racha:1},24*hora)).toBe(false);
   expect(retenida(acierto,32*24*hora)).toBe(false);
 });
 it('no convierte prácticas ni segundos intentos en controles nuevos',()=>{
   expect(partesRecientes([{...control,ts:11},control])).toEqual([control]);
   expect(partesRecientes([control,{...control,modo:'practica',ts:9}])).toHaveLength(0);
   expect(partesRecientes([{...control,limite:60},{...control,examen_id:'P2027_1'}])).toHaveLength(0);
 });
 it('respeta la duración opcional y ajusta la prioridad por coste y retención',()=>{
   const r=prioridad([tema],new Map(),[]);
   expect(plan(r,null)[0].tiempo).toBe(60);
   expect(plan(r,9)[0].tiempo).toBe(9);
   expect(prioridad([tema],new Map(),[],7,0,{'21|HTML':120})[0].valor).toBeCloseTo(r[0].valor/2);
   expect(prioridad([tema],new Map([['real',acierto]]),[],7,acierto.ts)[0].valor).toBeLessThan(r[0].valor);
   expect(prioridad([tema],new Map(),[control])[0].valor).toBeGreaterThan(r[0].valor);
 });
});
describe('Baremo y calibración',()=>{
 it('transforma mínimo, máximo y notas negativas sin mezclar convocatorias',()=>{
   expect([transformar(24,24,80),transformar(80,24,80),transformar(-3,24,80)]).toEqual([25,50,0]);
   const notas={ej1:nota(22,80),b3:nota(8,20)};
   expect(evaluarConvocatoria('LI_2024',notas).join(' ')).toContain('Alcanza el mínimo');
   expect(evaluarConvocatoria('LI_2025',notas).join(' ')).toContain('No alcanza el mínimo del test');
   expect(evaluarConvocatoria('P2027_1',notas).join(' ')).toContain('objetivos de práctica');
 });
 it('distingue el cupo y el corte a dos decimales',()=>{
   const valorar=(e:number,c=false)=>evaluarConvocatoria('LI_2025',{ej1:nota(24,80),b3:nota(10,20,e)},c).join(' ');
   expect(valorar(1)).toContain('Alcanza ambos mínimos');
   expect(valorar(2)).toContain('No alcanza el mínimo del supuesto');
   expect(valorar(2,true)).toContain('Alcanza ambos mínimos');
 });
 it('la única muestra simulada vive en esta prueba. Sin validación temporal o con mal ajuste no publica cifras',()=>{
   const cohorte=(convocatoria:number):Cohorte=>({fuente:'Ficticia '+convocatoria,convocatoria,grupos:Object.fromEntries(['bb','bm','ba','mb','mm','ma','ab','am','aa'].map((k,i)=>[k,{n:100,superan:10+i*10}]))});
   const d={formato,independientes:true,ajuste:cohorte(1),validacion:cohorte(2)};
   expect(estimar(null,50,14)).toBeNull();
   expect(estimar({...d,validacion:d.ajuste},50,14)).toBeNull();
   expect(estimar({...d,independientes:false},50,14)).toBeNull();
   expect(estimar(d,50,14)).toMatchObject({p:.9,n:100,ece:0});
   d.validacion.grupos.aa.superan=30;
   expect(estimar(d,50,14)).toBeNull();
 });
});
