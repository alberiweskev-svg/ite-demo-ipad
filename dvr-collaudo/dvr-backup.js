"use strict";
window.ITEBackup=(()=>{
const FORMAT="ite-dvr-encrypted-backup-1",MAX=150*1024*1024, enc=new TextEncoder();
const required=["original","master","work","copies","issues","sections","people","docs","check"];
function validKey(k){return typeof k==="string"&&/^private:(?:[a-zA-Z][a-zA-Z0-9-]{0,80})$/.test(k)&&k!=="private:seq";}
function ordered(entries){return entries.slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);}
function isCipher(v){return v&&typeof v.iv==="string"&&typeof v.ct==="string"&&v.iv.length===16&&v.ct.length>=24;}
function structure(meta,seq,entries){if(!meta||meta.format!==1||typeof meta.salt!=="string"||ITEVault.bytes(meta.salt).length!==16)throw Error("Metadati archivio non validi.");if(!Number.isSafeInteger(seq)||seq<0)throw Error("Progressivo archivio non valido.");if(!Array.isArray(entries)||entries.length>10000)throw Error("Elenco record non valido.");let seen=new Set();for(let entry of entries){if(!Array.isArray(entry)||entry.length!==2||!validKey(entry[0])||seen.has(entry[0])||!isCipher(entry[1]))throw Error("Record archivio non valido o duplicato.");seen.add(entry[0]);}for(let k of required)if(!seen.has("private:"+k))throw Error("Archivio incompleto: manca "+k+".");return new Map(entries);}
async function fingerprint(meta,seq,entries){let list=[];for(let [k,v] of ordered(entries)){list.push([k,await ITEVault.digest(enc.encode(JSON.stringify([v.iv,v.ct])))]);}return ITEVault.digest(enc.encode(JSON.stringify([FORMAT,meta.format,meta.salt,seq,list])));}
async function validateContent(meta,seq,entries,key,progress=()=>{}){
 let map=structure(meta,seq,entries),read=k=>ITEVault.unseal(k,map.get("private:"+k),key);
 if(!(await read("check"))?.ok)throw Error("Archivio non valido.");
 let work=await read("work"),copies=await read("copies"),people=await read("people"),issues=await read("issues"),sections=await read("sections"),docs=await read("docs");
 if(!work||work.seq!==seq||!Array.isArray(work.patches)||!Array.isArray(copies)||!Array.isArray(people)||!Array.isArray(issues)||!Array.isArray(sections)||!Array.isArray(docs))throw Error("Struttura o progressivo incoerente.");
 ITERevision.validateIndex(work,copies,seq,[...map.keys()]);
 ITERevision.preflight(work.patches,114);
 let master=await read("master"),numbers=new Set();for(let c of copies){if(!Number.isSafeInteger(c.seq)||c.seq>seq||numbers.has(c.seq)||!map.has("private:copy-"+c.seq))throw Error("Registro revisioni incoerente.");numbers.add(c.seq);}
 for(let k of map.keys())if(/^private:copy-\d+$/.test(k)&&!numbers.has(Number(k.slice(13))))throw Error("Copia priva di riferimento nel registro.");
 for(let [k,v] of map){
  let name=k.slice(8);progress("Verifica "+name+"…");
  let obj=await ITEVault.unseal(name,v,key);
  if(["original","master","historic"].includes(name)){
   if(!(obj?.blob instanceof Blob)||typeof obj.sha256!=="string")throw Error("Documento mancante: "+name);
   let a=new Uint8Array(await obj.blob.arrayBuffer());if(await ITEVault.digest(a)!==obj.sha256)throw Error("Integrità non verificata: "+name);
   if(name==="historic"&&obj.sha256!=="e44eb9a7b15668891126ae7d1bd5a037c904ad01a7ef3e3a185f745a84ec2b7f")throw Error("Il backup non contiene l’originale storico verificato.");
   let d=await PDFLib.PDFDocument.load(a),expected={original:102,master:114,historic:249}[name];if(d.getPageCount()!==expected)throw Error("Numero pagine non valido: "+name);
  }else if(/^copy-\d+$/.test(name)){
   let ref=copies.find(c=>c.seq===Number(name.slice(5)));if(!ref||!(obj?.blob instanceof Blob)||obj.seq!==ref.seq||obj.pages!==ref.pages)throw Error("Copia non coerente con il registro.");
   if(obj.snapshot?.patches!==undefined)ITERevision.preflight(obj.snapshot.patches,114);
   let verified=await ITERevision.verify(obj.blob,master,114);if((obj.sha256||ref.sha256)&&(!obj.sha256||obj.sha256!==ref.sha256||verified.sha256!==obj.sha256))throw Error("Impronta della revisione non coerente.");
  }
 }
 return {copies:copies.length,seq,records:map.size,historic:map.has("private:historic")};
}
async function create(meta,seq,entries,key,progress){
 let stats=await validateContent(meta,seq,entries,key,progress);
 let manifest=await ITEVault.seal("backup-manifest",{format:FORMAT,digest:await fingerprint(meta,seq,entries)},key);
 let file=new Blob([JSON.stringify({format:FORMAT,created:new Date().toISOString(),meta,seq,entries:ordered(entries),manifest})],{type:"application/json"});
 if(file.size>MAX)throw Error("Backup oltre il limite di 150 MiB: nessun dato è stato eliminato.");
 return {file,stats};
}
async function inspect(file,pw,progress=()=>{}){
 if(!file||file.size>MAX||file.size===0)throw Error("Seleziona un backup cifrato di dimensione non superiore a 150 MiB.");
 let pack;try{pack=JSON.parse((await file.text()).replace(/^\uFEFF/,""));}catch{throw Error("File non leggibile: seleziona il backup cifrato, non il fascicolo iniziale.");}
 if(pack.format!==FORMAT||!isCipher(pack.manifest))throw Error("Formato backup non riconosciuto.");
 structure(pack.meta,pack.seq,pack.entries);if(!pw)throw Error("Inserisci la password originale dell'archivio.");
 progress("Verifica password e integrità del backup…");
 let key=await ITEVault.derive(pw,ITEVault.bytes(pack.meta.salt)),manifest;
 try{manifest=await ITEVault.unseal("backup-manifest",pack.manifest,key);}catch{throw Error("Password errata o backup alterato.");}
 if(manifest?.format!==FORMAT||manifest.digest!==await fingerprint(pack.meta,pack.seq,pack.entries))throw Error("Backup incompleto o alterato.");
 let stats=await validateContent(pack.meta,pack.seq,pack.entries,key,progress);
 return {meta:pack.meta,seq:pack.seq,entries:pack.entries,key,stats};
}
return {FORMAT,MAX,structure,fingerprint,validateContent,create,inspect};
})();