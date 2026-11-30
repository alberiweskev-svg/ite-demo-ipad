/* Descriptive master-record changes only: preserve IDs and all hierarchy relationships. */
(function(root,factory){const common=typeof module==='object'&&module.exports,api=factory(common?require('./workflow296.js'):root.ITEWorkflow296,common?require('./operations297.js'):root.ITEOperations297);if(common)module.exports=api;else root.ITEMaster308=api;})(typeof globalThis!=='undefined'?globalThis:this,function(workflow,operations){
'use strict';
const allowed={clienti:['nome'],sedi:['nome','indirizzo'],impianti:['nome'],apparecchiature:['nome','marca','modello','matricola'],interventi:['nome','descrizione']};
const ensure=(value,message)=>{if(!value)throw Error(message);};
function fields(type){return Object.hasOwn(allowed,type)?[...allowed[type]]:[];}
function update(db,revision,type,id,patch){
 operations.validate(db);ensure(db.revision===revision,'Conflitto revisione: ricaricare il record prima di modificarlo');ensure(Object.hasOwn(allowed,type),'Anagrafica non modificabile');
 ensure(patch&&typeof patch==='object'&&!Array.isArray(patch)&&Object.keys(patch).length,'Modifica vuota o non valida');
 for(const [key,value]of Object.entries(patch)){ensure(allowed[type].includes(key),'Identificativi e collegamenti non modificabili');ensure(typeof value==='string'&&value.length<=2000&&(key==='matricola'||value.trim()),'Testo obbligatorio o troppo lungo: '+key);}
 const next=JSON.parse(JSON.stringify(db)),before=next.workflow[type].find(x=>x.id===id);ensure(before,'Record inesistente');const clean=Object.fromEntries(Object.entries(patch).map(([k,v])=>[k,v.trim()]).filter(([k,v])=>before[k]!==v));ensure(Object.keys(clean).length,'Nessuna modifica rilevata');
 next.workflow=workflow.update(next.workflow,type,id,clean);next.revision++;next.audit.push({revision:next.revision,azione:'modifica-'+type,riferimento:id,quando:new Date().toISOString(),prima:JSON.parse(JSON.stringify(before)),dopo:JSON.parse(JSON.stringify(next.workflow[type].find(x=>x.id===id)))});operations.validate(next);return next;
}
function search(db,type,query=''){operations.validate(db);ensure(Object.hasOwn(allowed,type),'Anagrafica non ricercabile');ensure(typeof query==='string','Ricerca non valida');const q=query.trim().toLocaleLowerCase('it-IT');return db.workflow[type].filter(x=>!q||Object.values(x).filter(v=>typeof v==='string').join(' ').toLocaleLowerCase('it-IT').includes(q)).map(x=>JSON.parse(JSON.stringify(x)));}
return {fields,update,search};
});
