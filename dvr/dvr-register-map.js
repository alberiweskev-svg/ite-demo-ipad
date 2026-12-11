"use strict";
window.ITERegisterMap=(()=>{
const W=595.3200073242188,H=841.9199829101562;
const supported=["S04","S05","S13","S15"];
const regions={S04:[85,57,590,547,750],S05:[85,57,435,547,585],S13:[61,57,455,547,740],S15:[67,57,445,547,740]};
function box(page,id,xy,text,opts={}){let [x0,y0,x1,y1]=xy;return {page,cell:id,origin:"register-v13",x:x0/W,y:y0/H,w:(x1-x0)/W,h:(y1-y0)/H,text:String(text??""),size:opts.size||9,mode:"replace",background:[1,1,1],align:opts.align||"left",structured:true,at:new Date().toISOString()};}
const clean=s=>String(s??"").replace(/\s+/g," ").trim();
const same=(a,b)=>["name","detail","evidence","date","due","confirmed","status","end"].every(k=>String(a?.[k]??"")===String(b?.[k]??""));
const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s.split("-").reverse().join("/"):"";
function changedIds(old,next){let om=new Map(old.map(r=>[r.id,r]));return next.filter(r=>!same(r,om.get(r.id))).map(r=>r.id);}
function summaryLine(r){let a=[clean(r.name),r.status==="Dismesso / cessato"?"CESSATO "+date(r.end):clean(r.status),clean(r.detail)];if(r.date)a.push("Controllo "+date(r.date));if(r.due)a.push("Termine "+date(r.due)+(r.confirmed?" (verificato dall'utente)":" (da confermare)"));if(r.evidence)a.push("Riscontro: "+clean(r.evidence));return a.filter(Boolean).join(" - ");}
function build(id,baseline,next,docs){
 const patches=[],warnings=[],region=regions[id],touched=new Set(changedIds(baseline,next)),rows=next.filter(r=>touched.has(r.id));
 if(!region)return {patches,warnings:["Capitolo "+id+": raccordo manuale delle pagine originali necessario."],pages:[]};
 const [page,x0,y0,x1,y1]=region;
 if(rows.length){
  let heading={S04:"AUTOMEZZI - VARIAZIONI REGISTRATE",S05:"ATTREZZATURE - VARIAZIONI REGISTRATE",S13:"DPI - VARIAZIONI REGISTRATE",S15:"FORMAZIONE - VARIAZIONI REGISTRATE"}[id];
  let text=heading+"\n"+rows.map(summaryLine).join("\n")+"\nDati dichiarati; verificare coerenza con il testo precedente e con gli allegati.";if(text.length>1000&&id!=="S13"&&id!=="S15"||text.length>2200){warnings.push("Pagina "+page+": elenco esteso, consultare il registro completo e raccordare manualmente il PDF.");text=heading+"\n"+rows.length+" voci variate nel registro aziendale. Dettagli non inseriti per limite di spazio: raccordo manuale necessario."; }patches.push(box(page,"register-"+id,[x0,y0,x1,y1],text,{size:9}));
 }
 // Existing course cells are anchored by the immutable three-document seed.
 if(id==="S15"){let bounds=[[166.7,199.5],[200.5,223.5],[224.5,247.5]];for(let i=0;i<Math.min(3,docs.length);i++){
  let old=baseline.find(r=>r.id===(docs[i].id||"DOC-"+(i+1))),r=next.find(r=>r.id===old?.id);if(!old||!r||!touched.has(r.id))continue;
  if(r.name!==old.name||r.detail!==old.detail||r.status==="Dismesso / cessato"){warnings.push("Pagina 67, riga "+(i+1)+": corso/addetto modificato o cessato; verificare manualmente la riga storica.");continue;}
  let [y0,y1]=bounds[i];if(r.date!==old.date)patches.push(box(67,"course-"+i+"-date",[304,y0,371,y1],date(r.date),{size:9}));
  if(r.due!==old.due)patches.push(box(67,"course-"+i+"-due",[373,y0,455.5,y1],date(r.due),{size:9}));
  if(r.confirmed!==old.confirmed||r.status!==old.status)patches.push(box(67,"course-"+i+"-state",[458,y0,546,y1],r.confirmed?"Data verificata":"Da verificare",{size:8}));
 }}
 return {patches,warnings,pages:[page],touched:[...touched]};
}
return {supported,regions,build,changedIds,same};
})();