// Ejecutar contra servidor efímero, nunca contra una cuenta de producción.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const navegador=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
const errores=[];
let p;
try {
 p=await navegador.newPage({viewport:{width:1360,height:840}});
 p.setDefaultTimeout(9000);
 p.on('pageerror',e=>{errores.push(e.message);console.error(e.message)});
 p.on('dialog',d=>d.accept());
 p.on('response',r=>{if(r.status()>=400&&r.url().includes('/data/'))errores.push(r.url()+' '+r.status())});
 const base='http://127.0.0.1:3109';
 const b=(name)=>p.getByRole('button',{name,exact:true});
 await p.goto(base);
 await p.locator('input[type=password]').fill('tai');
 await b('Entrar').click();
 await p.getByText('Tu próxima sesión').waitFor();
 await p.getByLabel('Minutos disponibles hoy').fill('12');
 await p.getByRole('button',{name:'Para ChatGPT',exact:true}).first().click();
 await p.getByLabel('Guion de estudio').waitFor();
 assert.match(await p.getByLabel('Guion de estudio').inputValue(),/PROGRESO.md/);
 await p.getByText('Traer el punto de lectura',{exact:false}).first().click();
 await p.locator('input[type=file]').setInputFiles({name:'PROGRESO.md',mimeType:'text/markdown',buffer:Buffer.from('## Retomar aquí\nTema 21\n**Próximo punto.** Listas HTML\n| t21-h-001 | LI2025-b3-10 | HTML | con pista |')});
 await p.getByText('Listas HTML',{exact:true}).waitFor();
 await p.getByText('Test de HTML',{exact:true}).waitFor();
 await p.getByText('Test del tema',{exact:true}).first().click();
 await p.getByText('Configura tu test').waitFor();
 await p.getByRole('combobox',{name:'Apartado',exact:true}).waitFor();
 await p.locator('select[aria-label="Apartado"]').selectOption('HTML');
 await p.locator('select[aria-label="Cantidad"]').selectOption('5');
 await p.getByRole('button',{name:/Empezar · 5 de/}).click();
 await p.getByRole('radio').nth(0).click();
 await p.getByRole('radio').nth(2).click();
 await b('Dejar en blanco').click();
 await b('Siguiente').click();
 await p.getByRole('radio').nth(1).click();
 await p.getByLabel('Revisar',{exact:true}).check();
 await p.reload();
 await b('Reanudar test · 1 de 5').click();
 assert.equal(await p.getByRole('radio').nth(1).getAttribute('aria-checked'),'true');
 assert(await p.getByLabel('Revisar',{exact:true}).isChecked());
 await b('Corregir').click();
 await p.getByText(/4 blancos/).waitFor();
 await p.getByText(/Intento guardado/).first().waitFor();
 await b('Dudas').click();
 assert.equal(await p.locator('article.q').count(),1);
 console.log('Traspaso de voz y corrección diferida OK');
 for(const ruta of ['/','/tema/3','/tema/7/test','/repaso','/dudas','/examenes']){
   await p.setViewportSize({width:390,height:844});await p.goto(base+ruta);
   await p.locator('main:not(:has(>p:only-child))').first().waitFor({timeout:3000}).catch(()=>{});
   await p.waitForTimeout(300);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+3),'Desbordamiento móvil '+ruta);
 }
 await p.setViewportSize({width:1360,height:840});
 for(const id of ['LI_2024','LI_2025','P2027_1','Control_1']){
   await p.goto(base+'/examenes/'+id);
   if(id==='Control_1'&&await p.getByText('No existe el examen',{exact:false}).count()>0)throw Error('Control ausente');
   await b('Empezar · 120 min').click();
   await p.getByRole('radio').nth(0).click();
   await b('Siguiente').click();await p.reload();
   await b('Continuar').click();
   if(id==='Control_1'){
     await p.locator('.sheet .cells').last().locator('button').first().click();
     await p.getByRole('radio').nth(1).click();
   }
   await b('Entregar').last().click();
   await p.getByRole('heading',{name:'Resultado',exact:true}).waitFor();
   await p.getByText('Intento guardado',{exact:false}).first().waitFor();
   if(id==='Control_1')await p.getByText('Primera medición completa.').first().waitFor();
   console.log(id+' · reanudación, envío y nota OK');
 }
 await p.goto(base);
 const voz=p.locator('.voz-cuenta');
 await voz.locator('summary').click();
 await p.getByLabel('Tema de la sesión').selectOption('21');
 await p.getByLabel('Apartado de lectura').selectOption({label:'HTML'});
 await p.getByLabel('Siguiente punto',{exact:true}).fill('Listas ordenadas de prueba');
 await b('Iniciar sesión de estudio').click();
 await voz.getByText('Guardado en tu cuenta.').waitFor();
 await b('Guardar pausa').click();
 await b('Reanudar sesión').waitFor();
 await p.reload();
 await voz.locator('summary').click();
 await b('Reanudar sesión').waitFor();
 assert.equal(await p.getByLabel('Siguiente punto',{exact:true}).inputValue(),'Listas ordenadas de prueba');
 await p.setViewportSize({width:390,height:844});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+3),'Desbordamiento en sesión oral');
 console.log('Reanudación de voz sin duración fija OK');
 assert.deepEqual(errores,[]);
} catch(e) {console.error(p?.url(), (await p?.locator('body').innerText())?.slice(0,800), errores);throw e;} finally {await navegador.close()}
