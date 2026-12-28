import { request } from 'node:http';
import { pathToFileURL } from 'node:url';

const socket='/run/estudia-tai-tutor/voz.sock';

export async function ejecutar(args,entrada=process.stdin,socketPath=socket){
  const [accion,n,id]=args;
  let ruta, cuerpo;
  if(accion==='progreso' && args.length<=2 && /^\d{1,9}$/.test(n??'0')){
    ruta='progreso?limite=25&desde='+(n??0);
  }else if(accion==='plan' && args.length===1){
    ruta='plan';
  }else if(accion==='tema' && args.length<=3 && /^(?:[1-9]|[12]\d|3[0-4])$/.test(n)){
    ruta='temas/'+n;
  }else if((accion==='evento'||accion==='plan-evento') && args.length===1){
    ruta=accion==='evento'?'eventos':'plan/eventos';
    const partes=[];
    let bytes=0;
    for await(const trozo of entrada){
      bytes+=Buffer.byteLength(trozo);
      if(bytes>16384)throw Error('Evento demasiado grande');
      partes.push(Buffer.from(trozo));
    }
    cuerpo=Buffer.concat(partes);
    JSON.parse(cuerpo.toString());
  }else throw Error('Operación no válida');
  const datos=await new Promise((resolve,reject)=>{
    const req=request({
      socketPath,path:'/api/voz/'+ruta,method:cuerpo?'POST':'GET',agent:false,
      signal:AbortSignal.timeout(8000),
      headers:cuerpo?{'content-type':'application/json','content-length':cuerpo.length}:{},
    },res=>{
      const partes=[];
      let bytes=0;
      res.on('error',reject);
      res.on('data',trozo=>{
        bytes+=trozo.length;
        if(bytes>4194304){res.destroy(Error('Respuesta demasiado grande'));return;}
        partes.push(trozo);
      });
      res.on('end',()=>{
        if(res.statusCode!==200)return reject(Object.assign(Error('Revisa el estado'),{status:res.statusCode}));
        try{resolve(JSON.parse(Buffer.concat(partes).toString()));}catch(e){reject(e);}
      });
    });
    req.on('error',reject);
    req.end(cuerpo);
  });
  if(accion==='tema'){
    if(id!==undefined){
      const pregunta=datos.preguntas.find(p=>p.pregunta_id===id || p.local===id);
      if(!pregunta)throw Error('Pregunta no disponible');
      return {tema:datos.tema,revision_temario:datos.revision_temario,pregunta};
    }
    datos.preguntas=datos.preguntas.map(({pregunta_id,local,revision_pregunta,apartado,tipo})=>
      ({pregunta_id,local,revision_pregunta,apartado,tipo}));
  }
  return datos;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try{console.log(JSON.stringify(await ejecutar(process.argv.slice(2))));}
  catch(e){
    console.error(JSON.stringify({error:'Operación sin confirmar',estado:e.status??null}));
    process.exitCode=1;
  }
}
