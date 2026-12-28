import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { strict as assert } from 'node:assert';
import { RAIZ, leer, preguntasDeExamen } from './historicas.mjs';

const actualizar=process.argv.includes('--actualizar');
function publicar(f,o) {
  const salida=join(RAIZ,f);
  const contenido=JSON.stringify(o,null,1)+'\n';
  if(actualizar) writeFileSync(salida,contenido);
  else assert.ok(existsSync(salida)&&readFileSync(salida,'utf8')===contenido,f+' desactualizado. Ejecuta npm run indices y revisa el cambio.');
}
const examenes=leer('examenes/index.json').map(i=>leer('examenes/'+i.id+'.json'));
const temas=leer('temas.json'), fuentes=leer('fuentes.json'), alias=leer('identidades.json');
assert.deepEqual(alias,leer('../apps/api/src/identidades.json'),'Desacuerdo entre web y API');
assert.deepEqual([...new Set(temas.map(t=>t.n))].sort((a,b)=>a-b),Array.from({length:34},(_,i)=>i+1));
const mapa=preguntasDeExamen(), porTema=new Map(), vigencia=new Map(), vinculadas=new Map(), origenes=new Map();
const firma=q=>[q.q,...'abcd'.split('').map(l=>q.op[l]).sort()].join('|').toLowerCase().replace(/\s+/g,' ').trim();
const comunes=new Set();
for(const [id,[doc,letra]] of Object.entries(fuentes.claves)) {
  const q=mapa.get(id);
  assert(q && fuentes.documentos[doc]?.url,id+' sin pregunta o documento');
  assert.equal(q.ok,letra,id+' difiere de '+doc);
  assert.equal(!!q.anulada,letra===null,id+' anulación');
  assert.equal(q.clave_vista,doc==='EMP_SEG_395985'?'oficial-provisional':'oficial',id+' procedencia');
}
if(actualizar)mkdirSync(join(RAIZ,'tutor'),{recursive:true});
for(const t of temas) {
  const codigo=String(t.n).padStart(2,'0'),f='tema_'+codigo;
  const c=leer('contenido/'+f+'.json');
  const texto=readFileSync(join(RAIZ,'lecciones/'+f+'.md'),'utf8').split('\n');
  const lineas=readFileSync(join(RAIZ,'contenido/'+f+'.json'),'utf8').split('\n');
  const posiciones=new Map(lineas.map((s,i)=>[s.match(/^\s*"id":\s*"([^"]+)"/)?.[1],i+1]));
  const indice=texto.flatMap((s,i)=>s.startsWith('## ')?[[i+1,s.slice(3)]]:[]);
  assert.equal(c.tema,t.n);
  assert(indice.length&&c.preguntas.some(q=>!q.anulada&&!q.obsoleta&&q.ok),'Tema vacío '+t.n);
  const bloques=new Map();
  for(const p of c.preguntas) {
    const id=p.ref??p.id;
    assert(!porTema.has(p.id),'ID local repetido '+p.id);
    porTema.set(p.id,p);
    comunes.add(firma(p));
    if(p.ref) {
      if(!vinculadas.has(id))vinculadas.set(id,[]);
      vinculadas.get(id).push(t.n);
      const q=mapa.get(id);
      assert(q&&!p.ref.startsWith('Control_'),id+' referencia no permitida');
      assert.equal(!!q.obsoleta,!!p.obsoleta,id+' vigencia contradictoria');
      if(p.origen.anio>=2022||p.origen.anio===2015&&p.origen.parte==='ej1')
        assert(fuentes.claves[id],id+' sin cotejo');
    }
    const estado=p.anulada?'anulada':p.obsoleta?'obsoleta':!p.ok?'sin clave':'vigente';
    assert(!vigencia.has(id)||vigencia.get(id)===estado,id+' estado contradictorio');
    vigencia.set(id,estado);
    const ep=p.epigrafe?.trim()||'General';
    if(!bloques.has(ep)) bloques.set(ep,{nombre:ep,historicas:[],practica:[],archivo:[]});
    const grupo=bloques.get(ep);
    const l=posiciones.get(p.id);
    assert(l,p.id+' sin posición');
    const entrada=[p.id,l];
    if(estado!=='vigente')grupo.archivo.push([...entrada,estado]);
    else if(p.tipo==='historica')grupo.historicas.push([...entrada,p.ref??null,p.clave,p.texto??'sin determinar']);
    else grupo.practica.push([...entrada,p.tipo]);
  }
  publicar('tutor/'+f+'.json',{tema:t.n,boe:t.boe,titulo:t.titulo,leccion:'content/lecciones/'+f+'.md',banco:'content/contenido/'+f+'.json',indice,apartados:[...bloques.values()]});
}
const formas=new Set();
for(const e of examenes) {
  for(const [k,p] of Object.entries(e.partes)) {
    if(e.formato==='2027'){
      assert.equal(p.preguntas.filter(q=>!q.reserva).length,k==='ej1'?80:20,e.id);
      assert.equal(p.preguntas.filter(q=>q.reserva).length,5);
    }
    for(const q of p.preguntas) {
      if(e.formato!=='2027'){comunes.add(firma(q));continue;}
      assert(!q.obsoleta&&!q.anulada&&q.ok,e.id+' posición retirada '+q.id);
      if(q.de){
        const src=mapa.get(q.de)??porTema.get(q.de);
        assert(src&&!src.anulada&&!src.obsoleta&&vigencia.get(q.de)!=='obsoleta',q.id+' retirada');
        assert.equal(q.de,alias[q.id],q.id+' sin identidad compartida');
        assert.deepEqual([q.q,q.op,q.ok,q.clave],[src.q,src.op,src.ok,src.clave_vista??src.clave],q.id+' copia contradictoria');
      }
      if(e.id.startsWith('Control_')){
        assert(!q.de&&!comunes.has(firma(q))&&!formas.has(firma(q)),q.id+' copia en control');
        assert(q.nota_clave&&q.clave==='practica');
        assert(k==='ej1'||temas.some(t=>t.n===q.tema&&['II','III'].includes(t.bloque)),q.id);
        formas.add(firma(q));
      }else comunes.add(firma(q));
    }
  }
}
for(const [a,id] of Object.entries(alias)) {
  assert(mapa.has(id)||porTema.has(id),'Origen desaparecido '+id);
  if(!mapa.has(a))assert(mapa.has(a+'-v2'),'Posición huérfana '+a);
}
// Validación con origen temporal móvil. Se mantienen los códigos temáticos actuales.
// Mide cobertura, no aciertos. La hora es un coste estimado de la primera vuelta.
const muestra=examenes.filter(e=>/^LI_\d+$/.test(e.id)).sort((a,b)=>a.anio-b.anio);
function casos(e,k){
  const p=e.partes[k].preguntas,base=p.filter(q=>!q.reserva&&!q.anulada);
  const n=Math.min(p.filter(q=>!q.reserva&&q.anulada).length,e.partes[k].limite_reservas??Infinity);
  return [...base,...p.filter(q=>q.reserva&&!q.anulada).slice(0,n)].map(q=>q.tema??vinculadas.get(q.id)?.[0]??null);
}
function evaluar(e,budget) {
  const entrenamiento=muestra.filter(x=>x.anio<e.anio);
  const costes=t=>t.horas_foco??t.horas;
  const frecuencia=(t,k)=>entrenamiento.reduce((s,x)=>{
    const qs=casos(x,k);
    return s+qs.filter(n=>n===t.n).length/qs.length*50;
  },0)/entrenamiento.length;
  const valores=temas.map(t=>({n:t.n,horas:costes(t),peso:frecuencia(t,'ej1')+frecuencia(t,'b3')}));
  function cubrir(porHora){
    let h=0;const elegidos=[];
    const valor=v=>v.peso/(porHora?v.horas:1);
    for(const t of [...valores].sort((a,b)=>valor(b)-valor(a)||a.n-b.n)){
      if(h+t.horas>budget)continue;
      h+=t.horas;elegidos.push(t.n);
    }
    const contar=k=>casos(e,k).filter(n=>elegidos.includes(n)).length;
    return {temas:elegidos,horas:h,test:contar('ej1'),supuesto:contar('b3')};
  }
  return {oep:e.anio,entrenamiento:entrenamiento.map(x=>x.anio),presupuesto:budget,frecuencia:cubrir(false),hora:cubrir(true),sinClasificar:casos(e,'ej1').filter(n=>n===null).length};
}
const retrospectiva=muestra.filter(e=>e.anio>=2022).flatMap(e=>[20,44,80].map(h=>evaluar(e,h)));
publicar('retrospectiva.json',retrospectiva);
console.log(temas.length+' temas · '+Object.keys(fuentes.claves).length+' claves cotejadas · '+Object.keys(alias).length+' equivalencias · '+formas.size+' posiciones reservadas · '+retrospectiva.length+' escenarios retrospectivos');
