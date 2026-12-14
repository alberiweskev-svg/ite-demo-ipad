"use strict";
window.ITERevision=(()=>{
const privateRecord=k=>k==="vault-meta"||typeof k==="string"&&k.startsWith("private:");
function snapshot(entries){return entries.filter(([k])=>privateRecord(k)).slice().sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);}
function sameRecords(a,b){let x=snapshot(a),y=snapshot(b);return x.length===y.length&&x.every(([k,v],i)=>k===y[i][0]&&JSON.stringify(v)===JSON.stringify(y[i][1]));}
function plan(work,copies,base){if(!Number.isSafeInteger(work?.seq)||work.seq<0||!Number.isSafeInteger(base)||base<0||base>999||!Array.isArray(copies))throw Error("Registro revisioni non valido.");let seen=new Set();for(let c of copies){if(!Number.isSafeInteger(c.seq)||c.seq<1||c.seq>work.seq||seen.has(c.seq))throw Error("Progressivo storico incoerente.");seen.add(c.seq);}let seq=Math.max(work.seq,base)+1;if(seq>999)throw Error("Progressivo oltre 999: verificare il registro.");return seq;}
function geometry(doc){return doc.getPages().map(p=>{let b=p.getCropBox(),m=p.getMediaBox();return [m.x,m.y,m.width,m.height,b.x,b.y,b.width,b.height,p.getRotation().angle];});}
function sameGeometry(a,b){return a.length===b.length&&a.every((p,i)=>p.length===b[i].length&&p.every((v,j)=>Math.abs(v-b[i][j])<.001));}
function preflight(patches,count,stamps=[]){if(!Array.isArray(patches))throw Error("Modifiche non valide.");for(let p of [...patches,...stamps]){if(!Number.isInteger(p.page)||p.page<1||p.page>count||![p.x,p.y,p.w,p.h,p.size].every(Number.isFinite)||p.x<0||p.y<0||p.w<=0||p.h<=0||p.x+p.w>1.000001||p.y+p.h>1.000001||p.size<=0||!["replace","note"].includes(p.mode)||typeof p.text!=="string")throw Error("Riquadro non valido a pagina "+p.page+".");}
 for(let i=0;i<patches.length;i++){let p=patches[i];for(let q of patches.slice(i+1)){if(ITEManual.overlaps(p,q))throw Error("Modifiche sovrapposte a pagina "+p.page+" ("+(p.cell||"manuale")+" / "+(q.cell||"manuale")+"). Nessun salvataggio consentito.");}if(stamps.some(q=>ITEManual.overlaps(p,q)))throw Error("Una modifica occupa il registro revisioni a pagina "+p.page+".");}}
async function verify(blob,master,expected){let b=new Uint8Array(await blob.arrayBuffer()),a=new Uint8Array(await master.blob.arrayBuffer());if(master.sha256&&await ITEVault.digest(a)!==master.sha256)throw Error("Impronta del PDF di lavoro non valida.");let d=await PDFLib.PDFDocument.load(b),o=await PDFLib.PDFDocument.load(a);if(d.getPageCount()!==expected||o.getPageCount()!==expected||!sameGeometry(geometry(o),geometry(d)))throw Error("Numero, formato o rotazione delle pagine non corrispondenti al modello.");return {sha256:await ITEVault.digest(b),pages:expected};}
function snapshotData(records){let data={};for(let k of ["fields","people","sections","issues","docs","registers","registerBaseline","registerNotes","guided"])data[k]=records[k];data.patches=records.work.patches;return data;}
// Compare the actual document and business data, not the timestamp of a monthly check.
const dataKeys=["fields","people","sections","issues","docs","registers","registerBaseline","registerNotes"];
const labels={fields:"Anagrafica e organigramma",people:"Personale",sections:"Capitoli DVR",issues:"Segnalazioni",docs:"Documentazione",registers:"Registri aziendali",registerBaseline:"Base registri",registerNotes:"Variazioni dichiarate"};
function canonical(x){if(Array.isArray(x))return x.map(canonical);if(x&&typeof x==="object"){let y={};for(const k of Object.keys(x).sort())if(x[k]!==undefined)y[k]=canonical(x[k]);return y;}return x;}
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
function visual(p){const {at,reason,...rest}=p;return rest;}
function pageDiff(a,b){let pages=[...new Set([...a,...b].map(p=>p.page))].sort((x,y)=>x-y);return pages.filter(n=>!equal(a.filter(p=>p.page===n).map(visual),b.filter(p=>p.page===n).map(visual)));}
function changeSummary(previous,current){
 if(!previous||!Array.isArray(previous.patches)||!Array.isArray(current?.patches))return {comparable:false,changed:true,pages:[],areas:[],pendingChanged:false};
 let pages=pageDiff(previous.patches,current.patches),areas=dataKeys.filter(k=>!equal(previous[k],current[k])).map(k=>labels[k]);
 const pending=v=>(v.guided?.pending||[]).map(p=>({id:p.id,notes:p.notes,pages:p.pages,status:p.status,warnings:p.warnings,checkedPages:p.checkedPages}));
 let pendingChanged=!equal(pending(previous),pending(current));
 return {comparable:true,changed:!!(pages.length||areas.length||pendingChanged),pages,areas,pendingChanged};
}
function validateIndex(work,copies,seq,keys){
 if(!Number.isSafeInteger(seq)||seq<0||seq>999||work?.seq!==seq||!Number.isSafeInteger(work?.base)||work.base<0||work.base>seq||!Array.isArray(work.patches)||!Array.isArray(copies))throw Error("Progressivo o struttura archivio incoerente.");
 let seen=new Set(),available=new Set(keys);
 for(let c of copies){
  if(!Number.isSafeInteger(c.seq)||c.seq<=work.base||c.seq>seq||seen.has(c.seq)||!available.has("private:copy-"+c.seq)||!Number.isInteger(c.pages)||c.pages!==114)throw Error("Registro revisioni incoerente.");
  seen.add(c.seq);
 }
 for(let k of available)if(/^private:copy-\d+$/.test(k)&&!seen.has(Number(k.slice(13))))throw Error("Copia priva di riferimento nel registro.");
 if(copies.length?Math.max(...seen)!==seq:seq!==work.base)throw Error("Ultima revisione mancante o progressivo incoerente.");
 if(seen.size!==seq-work.base)throw Error("Registro revisioni incompleto: manca una copia intermedia.");
 for(let n=work.base+1;n<=seq;n++)if(!seen.has(n))throw Error("Revisione "+n+" mancante.");
 return true;
}
return {snapshot,sameRecords,plan,geometry,sameGeometry,preflight,verify,snapshotData,changeSummary,validateIndex};
})();