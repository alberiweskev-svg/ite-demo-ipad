"use strict";
// Regression test with the real vendored PDFLib and editor functions.
// Synthetic pages only: no company data, no actual issued DVR.
const files=["vendor/pdf-lib.min.js","dvr-editor.js","dvr-map.js","dvr-registers.js","dvr-register-map.js","dvr-manual.js","dvr-revision.js"];
async function run(sources){
 const m={exports:{}};
 new Function("module","exports","setTimeout","clearTimeout",sources[files[0]])(m,m.exports,f=>{f();return 0},()=>{});
 const P=m.exports,w={};
 new Function("window",sources[files[2]])(w);
 new Function("window",sources[files[3]])(w);
 new Function("window","ITERegisters",sources[files[4]])(w,w.ITERegisters);
 new Function("window",sources[files[5]])(w);
 new Function("window","ITEManual",sources[files[6]])(w,w.ITEManual);
 const editor=sources[files[1]];
 const take=(a,b)=>{const i=editor.indexOf(a),j=editor.indexOf(b,i);if(i<0||j<0)throw Error("Editor extraction failed: "+a);return editor.slice(i,j);};
 const code=take("function wrapText","async function renderManualPreview")+take("function drawMapped","function present");
 const make=new Function("PDFLib","ITEMap","ITERevision","master","work",'const privateMode=true;const today=()=>"2026-12-14",number=n=>String(n).padStart(2,"0"),requireMaster=()=>{};class Blob{constructor(parts){this.data=parts[0]}async arrayBuffer(){return this.data.buffer.slice(this.data.byteOffset,this.data.byteOffset+this.data.byteLength)}};'+code+';return {buildFull};');
 const d=await P.PDFDocument.create(),land=new Set([30,31,...Array.from({length:25},(_,i)=>36+i)]),font=await d.embedFont(P.StandardFonts.Helvetica);
 for(let n=1;n<=114;n++){let pg=d.addPage(land.has(n)?[841.92,595.32]:[595.32,841.92]);pg.drawText("PAGINA DIMOSTRATIVA "+n,{x:45,y:500,font,size:10});}
 const bytes=await d.save(),original=await P.PDFDocument.load(bytes);
 // Inject recognized model identifier solely to exercise the real revision stamping branch.
 const master={sha256:w.ITEMap.masterHash,blob:{arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}};
 const fields=w.ITEMap.fields({sedeLegale:"Via A 1",sedeOperativa:"Via B 2"},{sedeLegale:"Via C 3",sedeOperativa:"Via D 4"}).patches;
 const people=[{id:"P1",name:"Addetto A",role:"Tecnico",hours:40,active:true}];
 const roster=w.ITEMap.roster([],people).patches,reg=[];
 for(let id of ["S04","S05","S06","S13","S14","S15"])reg.push(...w.ITERegisterMap.build(id,[],[{id:"TEST-"+id,name:"Voce dimostrativa",status:"Attivo",detail:"Controllo di prova",date:"2026-12-01",due:"2027-01-01",evidence:"Registro prova",confirmed:true}],[],[],people).patches);
 const patches=[...fields,...roster,...reg],work={base:2,seq:2,patches},engine=make(P,w.ITEMap,w.ITERevision,master,work),results=[];
 const test=(name,ok)=>results.push({name,ok:!!ok});
 const result=await engine.buildFull(false,3,"Aggiornamento di prova",true),out=await P.PDFDocument.load(await result.blob.arrayBuffer());
 test("114 pagine",out.getPageCount()===114);
 test("Geometria identica",w.ITERevision.sameGeometry(w.ITERevision.geometry(original),w.ITERevision.geometry(out)));
 test("Titolo REV. 03",out.getTitle()==="DVR - BOZZA REV. 03");
 test("Bozza non emessa",out.getSubject().includes("non emessa"));
 test("Progressivo 03",w.ITERevision.plan(work,[],2)===3);
 const expected=new Set([...patches.map(p=>p.page),1,3]);
 const streams=(doc,n)=>{let a=doc.getPage(n-1).node.Contents();return a instanceof P.PDFArray?a.size():a?1:0;};
 const touched=[];for(let n=1;n<=114;n++)if(streams(out,n)!==streams(original,n))touched.push(n);
 test("Nuovi stream solo su pagine previste",touched.length===expected.size&&touched.every(n=>expected.has(n)));
 test("Oggetto originale non modificato",original.getTitle()!=="DVR - BOZZA REV. 03");
 const second=await engine.buildFull(false,4,"Seconda prova",true),out2=await P.PDFDocument.load(await second.blob.arrayBuffer());
 test("REV. 04 distinta da REV. 03",out2.getTitle()==="DVR - BOZZA REV. 04"&&out.getTitle()==="DVR - BOZZA REV. 03");
 test("Indice coerente",w.ITERevision.validateIndex({base:2,seq:4,patches},[{seq:3,pages:114},{seq:4,pages:114}],4,["private:copy-3","private:copy-4"]));
 test("Timestamp ignorati",!w.ITERevision.changeSummary({patches},{patches:patches.map(p=>({...p,at:"test"}))}).changed);
 try{await engine.buildFull(false,3,"Prova",true,[...patches,patches[0]]);test("Sovrapposizione bloccata",false);}catch(e){test("Sovrapposizione bloccata",e.message.includes("sovrapposte"));}
 return {results,modified:touched.length,unchanged:114-touched.length};
}
if(typeof module!=="undefined"&&module.exports){
 module.exports={run,files};
 if(require.main===module){
  const fs=require("node:fs"),path=require("node:path");
  const sources=Object.fromEntries(files.map(f=>[f,fs.readFileSync(path.join(__dirname,"..",f),"utf8")]));
  run(sources).then(result=>{console.log(JSON.stringify(result,null,2));if(result.results.some(r=>!r.ok))process.exitCode=1;}).catch(e=>{console.error(e);process.exitCode=1;});
 }
}
