"use strict";
window.ITEStorage=(()=>{
function read(db){return new Promise((resolve,reject)=>{let tx=db.transaction("records","readonly"),r=tx.objectStore("records").openCursor(),all=[];r.onsuccess=()=>{let c=r.result;if(c){all.push([c.key,c.value]);c.continue();}};tx.oncomplete=()=>resolve(ITERevision.snapshot(all));tx.onabort=()=>reject(tx.error||Error("Lettura annullata"));tx.onerror=()=>reject(tx.error||Error("Lettura non riuscita"));});}
function merge(expected,entries,seq){let m=new Map(expected);for(let [k,v] of entries)m.set(k,v);if(seq!==undefined)m.set("private:seq",seq);return ITERevision.snapshot([...m]);}
function commit(db,expected,entries,seq){return new Promise((resolve,reject)=>{
 if(!Array.isArray(expected))return reject(Error("Sessione archivio non inizializzata."));
 let tx=db.transaction("records","readwrite"),store=tx.objectStore("records"),r=store.openCursor(),actual=[],conflict=false;
 tx.oncomplete=()=>resolve(merge(expected,entries,seq));tx.onerror=()=>reject(tx.error||Error("Salvataggio non riuscito"));tx.onabort=()=>reject(Error(conflict?"Archivio modificato in un’altra scheda. Nessun dato sovrascritto: riapri e sblocca il programma.":"Salvataggio annullato; nessun record parziale."));
 r.onsuccess=()=>{let c=r.result;if(c){actual.push([c.key,c.value]);c.continue();return;}if(!ITERevision.sameRecords(expected,actual)){conflict=true;tx.abort();return;}for(let [k,v] of entries){if(/^private:copy-\d+$/.test(k)||["private:original","private:master","private:historic","private:check"].includes(k))store.add(v,k);else store.put(v,k);}if(seq!==undefined)store.put(seq,"private:seq");};
 });}
return {read,merge,commit};
})();