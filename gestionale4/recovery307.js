/* Recovery of the shared TEST archive; retain exact previous storage strings. */
(function(root,factory){const common=typeof module==='object'&&module.exports,api=factory(common?require('./operations297.js'):root.ITEOperations297);if(common)module.exports=api;else root.ITERecovery307=api;})(typeof globalThis!=='undefined'?globalThis:this,function(operations){
'use strict';
const KEY='ite-integrated-299-TEST',PREVIOUS=KEY+'-pre-restore-307',MAX_BACKUP=12000000;
const ensure=(value,message)=>{if(!value)throw Error(message);};
function envelope(raw){ensure(raw===null||typeof raw==='string','Snapshot non valido');return {schema:'ite-storage-copy-4.0.307',testOnly:true,creato:new Date().toISOString(),raw};}
function inspect(storage){const raw=storage.getItem(KEY);if(raw===null)return {raw,exists:false,valid:true,revision:0,problem:null};try{const db=operations.importTest(raw);return {raw,exists:true,valid:true,revision:db.revision,problem:null};}catch(e){return {raw,exists:true,valid:false,revision:null,problem:e.message};}}
function decode(raw){ensure(typeof raw==='string'&&raw.length<MAX_BACKUP,'Backup troppo grande');let parsed=JSON.parse(raw);if(parsed&&parsed.schema==='ite-storage-copy-4.0.307'){ensure(parsed.testOnly===true&&typeof parsed.raw==='string','Copia vuota o non TEST');parsed=JSON.parse(parsed.raw);}const db=operations.importTest(JSON.stringify(parsed));return db;}
function preview(raw){const db=decode(raw);return {encoded:operations.exportTest(db),summary:{revision:db.revision,anagrafiche:Object.fromEntries(['clienti','sedi','impianti','apparecchiature','interventi'].map(k=>[k,db.workflow[k].length])),rapporti:db.rapporti.length,allegati:(db.allegati303||[]).length,bytesAllegati:(db.allegati303||[]).reduce((n,x)=>n+x.bytes,0)}};}
function restore(storage,expectedRaw,backup){
 const next=decode(backup),encoded=operations.exportTest(next);ensure(storage.getItem(KEY)===expectedRaw,'Archivio modificato dopo l’anteprima: ricaricare il backup');
 const oldCopy=storage.getItem(PREVIOUS),newCopy=JSON.stringify(envelope(expectedRaw));let primaryStarted=false;
 const revert=(key,value)=>{if(storage.getItem(key)!==value){if(value===null)storage.removeItem(key);else storage.setItem(key,value);}ensure(storage.getItem(key)===value,'Ripristino bytes non verificato');};
 try{
  storage.setItem(PREVIOUS,newCopy);ensure(storage.getItem(PREVIOUS)===newCopy,'Copia preventiva non verificata');
  ensure(storage.getItem(KEY)===expectedRaw,'Archivio modificato durante la preparazione');
  primaryStarted=true;storage.setItem(KEY,encoded);ensure(storage.getItem(KEY)===encoded,'Rilettura ripristino fallita');
 }catch(e){
  // Never overwrite a competing tab if the primary write was not started.
  try{if(primaryStarted&&storage.getItem(KEY)===encoded)revert(KEY,expectedRaw);else ensure(storage.getItem(KEY)===expectedRaw,'Archivio concorrente: riaprire prima di operare');revert(PREVIOUS,oldCopy);}catch(rollback){throw Error('Recupero interrotto; verificare copia di emergenza e archivio: '+rollback.message);}
  throw e;
 }
 return next;
}
function emergency(storage){return JSON.stringify(envelope(storage.getItem(KEY)),null,2);}
function previous(storage){const raw=storage.getItem(PREVIOUS);ensure(raw!==null,'Nessuna copia precedente disponibile');const copy=JSON.parse(raw);ensure(copy.schema==='ite-storage-copy-4.0.307'&&copy.testOnly===true&&(copy.raw===null||typeof copy.raw==='string'),'Copia precedente non leggibile');return JSON.stringify(copy,null,2);}
return {KEY,PREVIOUS,MAX_BACKUP,inspect,preview,restore,emergency,previous};
});
