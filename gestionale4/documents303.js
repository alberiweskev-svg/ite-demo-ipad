/* Local synthetic attachments. CRC32 detects accidental corruption, not authenticity. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ITEDocuments303=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MAX_FILE=1024*1024,MAX_TOTAL=2*1024*1024;
const targets=['clienti','sedi','impianti','apparecchiature','interventi'];
const copy=x=>JSON.parse(JSON.stringify(x));
const ensure=(x,m)=>{if(!x)throw Error(m);};
function crc(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return ((c^0xffffffff)>>>0).toString(16).padStart(8,'0');}
function encode(bytes){let s='';for(const b of bytes)s+=String.fromCharCode(b);return btoa(s);}
function decode(s){ensure(typeof s==='string'&&s.length<=Math.ceil(MAX_FILE/3)*4&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s),'Contenuto base64 non valido');return Uint8Array.from(atob(s),x=>x.charCodeAt(0));}
function fileCheck(d){
 ensure(typeof d.nome==='string'&&d.nome.length<=160&&!/[\\/\x00-\x1f]/.test(d.nome),'Nome file non valido');
 ensure(['DICO','DIRI','FOTO','ALLEGATO'].includes(d.tipo),'Categoria non valida');
 const bytes=decode(d.base64);ensure(bytes.length>0&&bytes.length<=MAX_FILE&&bytes.length===d.bytes&&crc(bytes)===d.crc32,'File vuoto, troppo grande o corrotto');
 const starts=s=>s.every((b,i)=>bytes[i]===b);
 const pdf=d.mime==='application/pdf'&&/\.pdf$/i.test(d.nome)&&starts([37,80,68,70,45]);
 const png=d.mime==='image/png'&&/\.png$/i.test(d.nome)&&starts([137,80,78,71,13,10,26,10]);
 const jpg=d.mime==='image/jpeg'&&/\.jpe?g$/i.test(d.nome)&&starts([255,216,255]);
 ensure(pdf||png||jpg,'Formato ammesso: PDF, JPEG o PNG con firma coerente');
 ensure(!['DICO','DIRI'].includes(d.tipo)||pdf,'Di.Co./Di.Ri. richiede PDF');ensure(d.tipo!=='FOTO'||png||jpg,'Fotografia richiede JPEG o PNG');
 return bytes;
}
function validate(db){
 if(db.allegati303===undefined)return true;
 ensure(Array.isArray(db.allegati303),'Elenco allegati non valido');let total=0;const ids=new Set();
 for(const d of db.allegati303){ensure(d&&typeof d.id==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(d.id)&&!ids.has(d.id),'ID allegato duplicato o non valido');ids.add(d.id);
 ensure(d.testOnly===true,'Solo allegati TEST');ensure(targets.includes(d.archivio)&&db.workflow[d.archivio].some(x=>x.id===d.riferimentoId),'Collegamento allegato inesistente');
 if(d.rapportoId)ensure(d.archivio==='interventi'&&db.rapporti.some(r=>r.id===d.rapportoId&&r.interventoId===d.riferimentoId),'Rapporto non appartenente all’intervento');
 ensure(typeof d.creato==='string'&&Number.isFinite(Date.parse(d.creato)),'Data allegato non valida');fileCheck(d);total+=d.bytes;ensure(total<=MAX_TOTAL,'Archivio allegati oltre 2 MiB');
 }
 const records=new Map(db.allegati303.map(d=>[d.id,d])),replaced=new Set();
 for(const d of db.allegati303){
  if(d.precedenteId===undefined)continue;
  const parent=records.get(d.precedenteId);
  ensure(parent&&parent.id!==d.id&&!replaced.has(parent.id),'Storico allegati mancante, ciclico o ramificato');
  replaced.add(parent.id);
  ensure(typeof d.motivazione==='string'&&d.motivazione.trim().length>0&&d.motivazione.length<=500,'Motivazione revisione obbligatoria (massimo 500 caratteri)');
  ensure(['tipo','archivio','riferimentoId','rapportoId'].every(k=>(d[k]||null)===(parent[k]||null)),'La revisione deve mantenere categoria e collegamenti');
  const seen=new Set([d.id]);let current=parent;
  while(current){ensure(!seen.has(current.id),'Storico allegati ciclico');seen.add(current.id);current=records.get(current.precedenteId);}
 }
 return true;
}
function prepare({id,nome,mime,tipo,archivio,riferimentoId,rapportoId},bytes){ensure(bytes instanceof Uint8Array&&bytes.length<=MAX_FILE,'File oltre 1 MiB');const d={id,nome,mime,tipo,archivio,riferimentoId,rapportoId:rapportoId||null,bytes:bytes.length,base64:encode(bytes),crc32:crc(bytes),testOnly:true,creato:new Date().toISOString()};fileCheck(d);return d;}
function add(db,rev,item){validate(db);ensure(db.revision===rev,'Conflitto revisione: ricaricare');const next=copy(db);next.allegati303=next.allegati303||[];next.allegati303.push(copy(item));next.revision++;next.audit.push({revision:next.revision,azione:'allegato-TEST',riferimento:item.id});validate(next);return next;}
function remove(db,rev,id){validate(db);ensure(db.revision===rev,'Conflitto revisione: ricaricare');const item=(db.allegati303||[]).find(x=>x.id===id);ensure(item,'Allegato inesistente');ensure(!item.precedenteId&&!db.allegati303.some(x=>x.precedenteId===id),'Documento con storico: conservare tutte le revisioni');const next=copy(db);next.allegati303=next.allegati303.filter(x=>x.id!==id);next.revision++;next.audit.push({revision:next.revision,azione:'rimozione-allegato',riferimento:id});validate(next);return next;}
function revise(db,rev,previousId,item,reason){
 validate(db);ensure(db.revision===rev,'Conflitto revisione: ricaricare');
 const previous=(db.allegati303||[]).find(x=>x.id===previousId);ensure(previous,'Documento da revisionare inesistente');
 ensure(!db.allegati303.some(x=>x.precedenteId===previousId),'Revisionare soltanto la versione corrente');
 ensure(item.precedenteId===undefined&&item.motivazione===undefined,'Metadati revisione riservati');
 const next=add(db,rev,{...copy(item),precedenteId:previousId,motivazione:reason});
 next.audit[next.audit.length-1]={revision:next.revision,azione:'revisione-allegato',riferimento:item.id,precedenteId:previousId,motivazione:reason};
 return next;
}
function history(db,id){validate(db);const all=db.allegati303||[],records=new Map(all.map(x=>[x.id,x]));let item=records.get(id);ensure(item,'Allegato inesistente');while(item.precedenteId)item=records.get(item.precedenteId);const result=[];while(item){result.push(copy(item));item=all.find(x=>x.precedenteId===item.id);}return result;}
function search(db,{interventoId='',query='',tipo='',storico=false}={}){validate(db);ensure(typeof query==='string'&&typeof storico==='boolean','Filtro non valido');const all=db.allegati303||[],superseded=new Set(all.map(x=>x.precedenteId));const candidates=interventoId?dossier(db,interventoId):all;const q=query.trim().toLocaleLowerCase('it-IT');return candidates.filter(x=>(storico||!superseded.has(x.id))&&(!tipo||x.tipo===tipo)&&(!q||[x.nome,x.tipo,x.archivio,x.riferimentoId,x.rapportoId,x.motivazione].filter(Boolean).join(' ').toLocaleLowerCase('it-IT').includes(q))).map(copy);}
function dossier(db,interventoId){validate(db);const i=db.workflow.interventi.find(x=>x.id===interventoId);ensure(i,'Intervento inesistente');const a=db.workflow.apparecchiature.find(x=>x.id===i.apparecchiaturaId),p=db.workflow.impianti.find(x=>x.id===a.impiantoId),s=db.workflow.sedi.find(x=>x.id===p.sedeId);const ids=[s.clienteId,s.id,p.id,a.id,i.id];return (db.allegati303||[]).filter(d=>ids[targets.indexOf(d.archivio)]===d.riferimentoId).map(copy);}
return {MAX_FILE,MAX_TOTAL,targets,validate,prepare,add,remove,revise,history,search,dossier,bytes:fileCheck};
});
