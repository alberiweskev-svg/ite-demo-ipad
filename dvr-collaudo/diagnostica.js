"use strict";
(() => {
const $=id=>document.getElementById(id);
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
const request=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error("Richiesta IndexedDB fallita"));});
const openDB=name=>new Promise((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore("records");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||Error("Apertura IndexedDB fallita"));r.onblocked=()=>reject(Error("Apertura bloccata"));});
async function mustReject(fn){let rejected=false;try{await fn();}catch(e){rejected=true;}assert(rejected,"Operazione non bloccata");}
const checks=[];
function report(name,state,detail){const li=document.createElement("li");li.textContent=state+" – "+name+(detail?" · "+detail:"");li.className=state==="OK"?"ok":state==="KO"?"ko":"nt";$("results").appendChild(li);checks.push({name,state,detail});}
async function test(name,fn){try{const value=await fn();report(name,"OK",typeof value==="string"?value:"");return true;}catch(e){report(name,"KO",e?.message||String(e));return false;}}
function skipped(name){report(name,"NON TESTATO","Prerequisito non superato");}
let running=false,reader=null;
async function run(){
 if(running)return;if(reader){reader.dispose();reader=null;}$("preview").hidden=true;running=true;$("run").disabled=true;$("copy").disabled=true;$("results").textContent="";checks.length=0;$("summary").textContent="Verifiche in corso…";
 let key=null,salt=null,cipher=null,db=null,dbName="",pdfBytes=null;
 try{
 const cryptoOK=await test("Contesto sicuro e Web Crypto",async()=>{assert(window.isSecureContext&&window.crypto?.subtle,"Aprire il sito HTTPS in un browser compatibile");salt=crypto.getRandomValues(new Uint8Array(16));key=await ITEVault.derive("solo-collaudo-password-2026",salt);cipher=await ITEVault.seal("probe",{test:"Dati fittizi"},key);assert((await ITEVault.unseal("probe",cipher,key)).test==="Dati fittizi","Decifratura non corretta");return "PBKDF2 e AES-GCM";});
 if(cryptoOK){
 await test("Password errata respinta",async()=>{const wrong=await ITEVault.derive("password-errata-collaudo",salt);await mustReject(()=>ITEVault.unseal("probe",cipher,wrong));});
 await test("Record alterato respinto",async()=>{const a=ITEVault.bytes(cipher.ct);a[0]^=1;await mustReject(()=>ITEVault.unseal("probe",{...cipher,ct:ITEVault.b64(a)},key));});
 }else{skipped("Password errata respinta");skipped("Record alterato respinto");}
 const idbOK=await test("IndexedDB: scrittura, chiusura e riapertura",async()=>{assert(window.indexedDB,"IndexedDB non disponibile");dbName="ite-dvr-diagnostica-"+Date.now()+"-"+Math.random().toString(36).slice(2);db=await openDB(dbName);const before=await ITEStorage.read(db);await ITEStorage.commit(db,before,[["private:work",{seq:2}],["private:original",{test:"intatto"}]],2);db.close();db=null;db=await openDB(dbName);const values=new Map(await ITEStorage.read(db));assert(values.get("private:seq")===2&&values.get("private:original")?.test==="intatto","Dati di prova non recuperati");});
 if(idbOK){
 await test("Modifica concorrente bloccata",async()=>{const snapshot=await ITEStorage.read(db);await ITEStorage.commit(db,snapshot,[["private:work",{seq:3}]],3);await mustReject(()=>ITEStorage.commit(db,snapshot,[["private:work",{seq:4}]],4));assert(new Map(await ITEStorage.read(db)).get("private:seq")===3,"Progressivo alterato");});
 await test("Originale non sovrascrivibile e rollback",async()=>{const snap=await ITEStorage.read(db);await mustReject(()=>ITEStorage.commit(db,snap,[["private:work",{seq:9}],["private:original",{test:"alterato"}]],9));const after=await ITEStorage.read(db);assert(ITERevision.sameRecords(snap,after),"Rollback non completo");});
 }else{skipped("Modifica concorrente bloccata");skipped("Originale non sovrascrivibile e rollback");}
 const pdfOK=await test("PDF-Lib: generazione e riapertura 114 pagine",async()=>{const p=await PDFLib.PDFDocument.create();const f=await p.embedFont(PDFLib.StandardFonts.Helvetica);for(let n=1;n<=114;n++){const q=p.addPage([595.32,841.92]);q.drawText("TEST DVR - PAGINA "+n,{x:40,y:760,font:f,size:12});}pdfBytes=await p.save();const q=await PDFLib.PDFDocument.load(pdfBytes);assert(q.getPageCount()===114,"Conteggio errato");return pdfBytes.byteLength+" byte";});
 if(pdfOK){
 await test("PDF.js: anteprima effettiva su canvas",async()=>{const lib=await import("./vendor/pdf.min.mjs");lib.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",location.href).href;$("preview").hidden=false;reader=ITEPdfViewer.mount($("preview"),{pdfjs:Promise.resolve(lib),choices:[{id:"test",label:"PDF di prova completo (114 pagine)",load:async()=>({blob:new Blob([pdfBytes],{type:"application/pdf"}),name:"TEST_DVR_114_PAGINE.pdf"})}],initialId:"test"});assert(await reader.ready&&reader.state().count===114,"Anteprima non riuscita");assert(await reader.navigate(2)&&reader.state().page===2,"Avanti non riuscito");assert(await reader.navigate(114)&&reader.state().page===114,"Vai a pagina non riuscito");assert(await reader.navigate(1)&&reader.state().page===1,"Ritorno a pagina 1 non riuscito");return "Navigazione verificata: 1 → 2 → 114 → 1";});
 }else skipped("PDF.js: anteprima effettiva su canvas");
 }finally{
 if(db)db.close();
 if(dbName){await test("Pulizia database temporaneo",()=>new Promise((resolve,reject)=>{const r=indexedDB.deleteDatabase(dbName);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error||Error("Pulizia non riuscita"));r.onblocked=()=>reject(Error("Pulizia bloccata"));}));}
 const ok=checks.filter(x=>x.state==="OK").length,ko=checks.filter(x=>x.state==="KO").length;$("summary").textContent=ok+" OK · "+ko+" KO · "+(checks.length-ok-ko)+" non testati. Non certifica il funzionamento del DVR reale.";$("copy").disabled=false;$("run").disabled=false;running=false;
 }
}
$("run").addEventListener("click",()=>run().catch(e=>{$("summary").textContent=e.message;running=false;$("run").disabled=false;}));
$("copy").addEventListener("click",async()=>{const text="I.T.E. DVR – Diagnostica 23S\n"+checks.map(x=>x.state+" | "+x.name+(x.detail?" | "+x.detail:"")).join("\n");try{await navigator.clipboard.writeText(text);$("copyStatus").textContent="Risultati copiati.";}catch(e){$("report").value=text;$("report").hidden=false;$("report").select();$("copyStatus").textContent="Copia manualmente il testo selezionato.";}}); 
})();