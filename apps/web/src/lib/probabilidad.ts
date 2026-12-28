// Protocolo prospectivo. Sólo datos agregados y anónimos de cohortes distintas.
// Las etiquetas son resultados finales del proceso, nunca las notas del propio simulacro.
export type Celda={n:number;superan:number};
export type Cohorte={convocatoria:number;fuente:string;grupos:Record<string,Celda>};
export type Evidencia={formato:string;independientes:boolean;ajuste:Cohorte;validacion:Cohorte};
export const formato='TAI-LI-80-20-II+III-v1';
export function estrato(test:number,supuesto:number){
  return (test<32?'b':test<44?'m':'a')+(supuesto<10?'b':supuesto<14?'m':'a');
}
export function estimar(datos:Evidencia|null,test:number,supuesto:number) {
  if(!datos||datos.formato!==formato||datos.independientes!==true||!Number.isFinite(test)||!Number.isFinite(supuesto))return null;
  const {ajuste:a,validacion:b}=datos;
  if(!a?.fuente||!b?.fuente||!(a.convocatoria<b.convocatoria)||!a.grupos||!b.grupos)return null;
  const codigos=['bb','bm','ba','mb','mm','ma','ab','am','aa'];
  const valida=(c:Celda)=>c&&Number.isInteger(c.n)&&Number.isInteger(c.superan)&&c.n>=30&&c.superan>=0&&c.superan<=c.n;
  if(!codigos.every(k=>valida(a.grupos[k])&&valida(b.grupos[k])))return null;
  const base=codigos.reduce((s,k)=>s+a.grupos[k].superan,0)/codigos.reduce((s,k)=>s+a.grupos[k].n,0);
  let brier=0,referencia=0,ece=0,total=0;
  for(const k of codigos) {
    const {n,superan}=b.grupos[k],p=a.grupos[k].superan/a.grupos[k].n;
    const perdida=(v:number)=>superan*(1-v)**2+(n-superan)*v**2;
    brier+=perdida(p);referencia+=perdida(base);ece+=Math.abs(n*p-superan);total+=n;
  }
  const k=estrato(test,supuesto),g=a.grupos[k],v=b.grupos[k],p=g.superan/g.n;
  if(brier>=referencia||ece/total>.05||Math.abs(p-v.superan/v.n)>.1)return null;
  const z=1.96,d=1+z*z/g.n,c=(p+z*z/(2*g.n))/d,h=z*Math.sqrt((p*(1-p)+z*z/(4*g.n))/g.n)/d;
  return {p,inferior:c-h,superior:c+h,n:g.n,ece:ece/total,brier:brier/total,fuente:b.fuente};
}
