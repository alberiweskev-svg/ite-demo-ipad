/* Synthetic intervention delivery package. Never mutates the shared archive. */
(function(root,factory){const common=typeof module==='object'&&module.exports;const api=factory(common?require('./documents303.js'):root.ITEDocuments303,common?require('./workflow296.js'):root.ITEWorkflow296,common?require('./operations297.js'):root.ITEOperations297);if(common)module.exports=api;else root.ITEDossier305=api;})(typeof globalThis!=='undefined'?globalThis:this,function(documents,workflow,operations){
'use strict';
const ensure=(value,message)=>{if(!value)throw Error(message);};
const copy=value=>JSON.parse(JSON.stringify(value));
const encoder=new TextEncoder();
const report=typeof module==='object'&&module.exports?require('./report306.js'):globalThis.ITEReport306;
async function build(db,interventoId,{storico=false,fotografie=true,creato=new Date().toISOString()}={},dependencies={}){
 operations.validate(db);ensure(typeof storico==='boolean','Selezione storico non valida');ensure(typeof creato==='string'&&Number.isFinite(Date.parse(creato)),'Data esportazione non valida');
 // Capture the entire source before the first asynchronous operation.
 ensure(typeof fotografie==='boolean'&&report,'Opzioni o modulo scheda non disponibili');const snapshot=copy(db),fascicolo=workflow.dossier(snapshot.workflow,interventoId);
 const Zip=dependencies.JSZip||(typeof module==='object'&&module.exports?require('../vendor/jszip.min.js'):globalThis.JSZip);
 const subtle=dependencies.subtle||globalThis.crypto?.subtle;ensure(typeof Zip==='function'&&subtle,'Esportazione ZIP o SHA-256 non disponibile');
 const hash=async bytes=>Array.from(new Uint8Array(await subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 const selected=documents.search(snapshot,{interventoId,storico});const zip=new Zip(),files=[];
 const add=async(path,bytes,metadata={})=>{zip.file(path,bytes);files.push({percorso:path,bytes:bytes.length,sha256:await hash(bytes),...metadata});};
 const reports=snapshot.rapporti.filter(r=>r.interventoId===interventoId);
 const context={schema:'ite-fascicolo-contesto-4.0.305',testOnly:true,revisioneArchivio:snapshot.revision,creato,fascicolo,rapporti:reports};
 await add('intervento-TEST.json',encoder.encode(JSON.stringify(context,null,2)),{contenuto:'gerarchia e rapporti intervento'});
 let position=0;
 for(const item of selected){
  const history=documents.history(snapshot,item.id),extension=item.mime==='application/pdf'?'pdf':item.mime==='image/png'?'png':'jpg';
  await add('allegati/'+String(++position).padStart(5,'0')+'-'+item.id+'.'+extension,documents.bytes(item),{
   id:item.id,nomeOriginale:item.nome,tipo:item.tipo,mime:item.mime,archivio:item.archivio,riferimentoId:item.riferimentoId,rapportoId:item.rapportoId||null,
   versione:history.findIndex(x=>x.id===item.id)+1,corrente:history.at(-1).id===item.id,precedenteId:item.precedenteId||null,motivazione:item.motivazione||null,creato:item.creato
  });
 }
 const readable=report.render(snapshot,interventoId,{storico,fotografie,creato});await add('scheda-TEST.html',encoder.encode(readable.html),{contenuto:'scheda leggibile e stampabile TEST'});
 const note='FASCICOLO I.T.E. 4.0.306 — SOLO DATI FITTIZI TEST\n\nIntervento: '+interventoId+'\nRevisione archivio: '+snapshot.revision+'\nCreato: '+creato+'\nVersioni: '+(storico?'storico completo':'solo correnti')+'\n\nscheda-TEST.html contiene il riepilogo leggibile e stampabile; i PDF restano file separati. indice-TEST.json elenca percorsi, collegamenti, versioni, dimensioni e SHA-256 dei file. I nomi originali sono nell’indice; i percorsi usano identificativi univoci per evitare collisioni. I documenti di cliente, sede, impianto e apparecchiatura sono inclusi per ereditarietà. I documenti di altri interventi sono esclusi.\n\nQuesto ZIP serve alla consultazione e alla consegna dimostrativa; non è il backup JSON ripristinabile. Per recuperare l’archivio usare Esporta backup TEST. Nessuna emissione, firma digitale o validazione normativa Di.Co./Di.Ri. SHA-256 rileva alterazioni rispetto all’indice, non prova autenticità o identità del firmatario. Il pacchetto non è cifrato.\n';
 await add('LEGGIMI-TEST.txt',encoder.encode(note),{contenuto:'istruzioni e limiti'});
 const manifest={schema:'ite-fascicolo-zip-4.0.305',testOnly:true,versioneApplicazione:'4.0.306',fotografieNellaScheda:fotografie,interventoId,revisioneArchivio:snapshot.revision,creato,storicoIncluso:storico,numeroAllegati:selected.length,files};
 zip.file('indice-TEST.json',JSON.stringify(manifest,null,2));
 const bytes=await zip.generateAsync({type:'uint8array',compression:'STORE'});
 return {filename:'ite-fascicolo-'+interventoId+'-r'+snapshot.revision+'-TEST.zip',bytes,manifest:copy(manifest)};
}
return {build};
});
