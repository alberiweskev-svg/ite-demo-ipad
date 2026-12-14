"use strict";
window.ITERegisterMap=(()=>{
const W=595.3200073242188,H=841.9199829101562;
const supported=["S03","S04","S05","S06","S07","S08","S09","S10","S11","S12","S13","S14","S15","S16","S17"];
const regions={S03:[33,57,480,547,750],S04:[85,57,590,547,750],S05:[85,57,435,547,585],S06:[106,57,230,547,390],S11:[106,57,400,547,560],S12:[34,57,430,547,750],S13:[61,57,455,547,740],S15:[67,57,445,547,740],S16:[35,57,565,547,750],S17:[106,57,570,547,750],S07:[32,57,380,547,750],S08:[62,57,455,547,595],S09:[27,57,520,547,632],S10:[27,57,642,547,754],S14:[62,57,605,547,750]};
const guarded=supported.slice();
const headings={S03:"LUOGHI DI LAVORO - VARIAZIONI DICHIARATE",S04:"AUTOMEZZI - VARIAZIONI REGISTRATE",S05:"ATTREZZATURE - VARIAZIONI REGISTRATE",S06:"BOMBOLE E AGENTI CHIMICI - RIESAME",S11:"RISCHI FISICI ED ESPOSIZIONI - RIESAME",S12:"IMPIANTI E ANTINCENDIO - VARIAZIONI DICHIARATE",S13:"DPI - VARIAZIONI REGISTRATE",S15:"FORMAZIONE - VARIAZIONI REGISTRATE",S16:"EMERGENZE - VARIAZIONI DICHIARATE",S17:"SCADENZE ED EVENTI - VARIAZIONI DICHIARATE",S07:"CANTIERI E INTERFERENZE - RIESAME",S08:"LAVORI IN QUOTA ED ELETTRICI - RIESAME",S09:"GAS E CLIMATIZZAZIONE - RIESAME",S10:"FOTOVOLTAICO E IDRAULICA - RIESAME",S14:"SORVEGLIANZA SANITARIA - RIESAME"};
const linked={S03:[33,36,37,38,39,103],S06:[39,96,97,98,104,106],S11:[40,46,78,79,80,81,82,83,84,99,105,106],S12:[33,34,38,39,75,76,105],S16:[35,75,76,77,105],S17:[3,34,35,106],S04:[35,85,103],S05:[34,85,103],S07:[32,46,63,104],S08:[31,46,62,87,91,93,104],S09:[27,46,104],S10:[27,31,46,104],S13:[61,62,105],S14:[62,67,99,105],S15:[62,67,105]};
function notesText(notes){return (notes||[]).map(n=>date(n.date)+" - "+clean(n.text)).join("\n");}
function notice(id,count){return headings[id]+"\n"+count+" variazioni nel registro. Dettagli non riportati per limite di spazio: raccordo manuale necessario. Non sostituisce le valutazioni esistenti.";}
function box(page,id,xy,text,opts={}){let [x0,y0,x1,y1]=xy;return {page,cell:id,origin:"register-v13",x:x0/W,y:y0/H,w:(x1-x0)/W,h:(y1-y0)/H,text:String(text??""),size:opts.size||9,mode:"replace",background:[1,1,1],align:opts.align||"left",structured:true,at:new Date().toISOString()};}
const clean=s=>String(s??"").replace(/\s+/g," ").trim();
const same=(a,b)=>["name","detail","evidence","date","due","confirmed","status","end","personId"].every(k=>String(a?.[k]??"")===String(b?.[k]??""))&&["brand","model","serial","purchase","commission"].every(k=>String(a?.asset?.[k]??"")===String(b?.asset?.[k]??""))&&ITERegisters.materialFields.every(([k])=>String(a?.material?.[k]??(k==="category"?"Da verificare":""))===String(b?.material?.[k]??(k==="category"?"Da verificare":"")))&&ITERegisters.vehicleFields.every(([k])=>String(a?.vehicle?.[k]??"")===String(b?.vehicle?.[k]??""));
const date=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?s.split("-").reverse().join("/"):"";
function changedIds(old,next){let om=new Map(old.map(r=>[r.id,r]));return next.filter(r=>!same(r,om.get(r.id))).map(r=>r.id);}
function summaryLine(r,people){let person=ITERegisters.personOf(r,people),personState=ITERegisters.personRecordState(r,person);let a=[clean(r.name),person?"Addetto: "+clean(person.name)+(person.active===false?" (cessato)":""):"",r.status==="Dismesso / cessato"?"CESSATO "+date(r.end):clean(r.status),personState,clean(r.detail)];if(r.asset){let aId=[r.asset.brand,r.asset.model,r.asset.serial?"Matricola "+r.asset.serial:""].map(clean).filter(Boolean).join(" / ");if(aId)a.push(aId);if(r.asset.purchase)a.push("Acquisto "+date(r.asset.purchase));if(r.asset.commission)a.push("Messa in servizio "+date(r.asset.commission));}if(r.material){let m=r.material;if(m.category)a.push(clean(m.category));if(m.supplier)a.push("Fornitore: "+clean(m.supplier));if(m.code)a.push("Codice: "+clean(m.code));if(m.quantity!==undefined&&m.quantity!=="")a.push("Quantità dichiarata: "+clean(m.quantity)+" "+clean(m.unit));if(m.location)a.push("Deposito: "+clean(m.location));if(m.storage)a.push("Stoccaggio dichiarato: "+clean(m.storage));if(m.sdsRef)a.push("SDS: "+clean(m.sdsRef)+(m.sdsDate?" del "+date(m.sdsDate):""));else if(m.category!=="Materiale non chimico")a.push("Applicabilità / disponibilità SDS da verificare");if(m.hazards)a.push("Pericoli dichiarati da SDS: "+clean(m.hazards));}if(r.vehicle){let v=r.vehicle;let ident=[v.brand,v.model,v.plate?"Targa "+v.plate:"",v.vin?"Telaio "+v.vin:""].map(clean).filter(Boolean).join(" / ");if(ident)a.push(ident);if(v.entry)a.push("Ingresso "+date(v.entry));if(v.odometer)a.push("Km "+clean(v.odometer));if(v.inspection)a.push("Revisione "+date(v.inspection));if(v.inspectionDue&&r.status!=="Dismesso / cessato")a.push("Prossima revisione "+date(v.inspectionDue)+(v.inspectionRef?" (riferimento: "+clean(v.inspectionRef)+")":" (da confermare)"));if(v.fittings)a.push("Allestimenti: "+clean(v.fittings));if(v.cargo)a.push("Trasporto dichiarato: "+clean(v.cargo));if(v.safety)a.push("Presidi dichiarati: "+clean(v.safety));}if(r.date)a.push("Controllo "+date(r.date));if(r.due&&r.status!=="Dismesso / cessato")a.push("Termine "+date(r.due)+(r.confirmed?" (verificato dall'utente)":" (da confermare)"));if(r.evidence)a.push("Riscontro: "+clean(r.evidence));return a.filter(Boolean).join(" - ");}
function build(id,baseline,next,docs,notes=[],people=[],peopleReview=false){
 const patches=[],warnings=[],region=regions[id],touched=new Set(changedIds(baseline,next));
 if(ITERegisters.personalChapters.includes(id))for(let r of next)if(ITERegisters.personRecordState(r,ITERegisters.personOf(r,people)))touched.add(r.id);
 const rows=next.filter(r=>touched.has(r.id)),review=peopleReview&&["S14","S15"].includes(id);
 if(!region)return {patches,warnings:["Capitolo "+id+": raccordo manuale delle pagine originali necessario."],pages:[]};
 const [page,x0,y0,x1,y1]=region;
 if(rows.length||(guarded.includes(id)&&notes.length)||review){
  let heading=headings[id];
  let text=[heading,review?"Variazione del personale: riesaminare gli adempimenti applicabili.":"",notesText(guarded.includes(id)?notes:[]),rows.map(r=>summaryLine(r,people)).join("\n"),"Dati dichiarati: verificare coerenza con il testo e gli allegati. Non costituisce nuova valutazione tecnica."].filter(Boolean).join("\n");
  let count=rows.length+(guarded.includes(id)?notes.length:0)+(review?1:0);
  if(id==="S04")text+="\nRiesaminare fissaggi, carichi, condizioni di trasporto, presidi e manutenzioni. Nessuna attestazione automatica di conformità.";
  if(id==="S05")text+="\nVerificare istruzioni, manutenzioni, addestramento e rischi pertinenti prima dell’utilizzo.";
  if(id==="S06")text+="\nRiesaminare SDS applicabili, quantità, condizioni di deposito, compatibilità, esposizioni e misure di protezione. Nessuna classificazione del rischio automatica.";
  if(id==="S14")text=heading+"\nVariazioni registrate nel fascicolo riservato. Verificare protocollo, mansioni, adempimenti e scadenze con il medico competente. Nessun dettaglio individuale riportato in questa sezione. Non costituisce giudizio di idoneità.";
  if(text.length>Math.floor((y1-y0)/10)*80){warnings.push("Pagina "+page+": elenco esteso, consultare il registro completo e raccordare manualmente il PDF.");text=notice(id,count);}
  let p=box(page,"register-"+id,[x0,y0,x1,y1],text,{size:9});p.fallbackText=id==="S14"?heading+"\nRiesame da completare con il medico competente. Consultare il fascicolo riservato.":notice(id,count);patches.push(p);
  if(guarded.includes(id))warnings.push("Capitolo "+id+": variazioni riportate come dichiarazioni, non come esito tecnico. Riesaminare le pagine collegate e gli allegati applicabili.");
 }
 // Existing course cells are anchored by the immutable three-document seed.
 if(id==="S15"){let bounds=[[166.7,199.5],[200.5,223.5],[224.5,247.5]];for(let i=0;i<Math.min(3,docs.length);i++){
  let old=baseline.find(r=>r.id===(docs[i].id||"DOC-"+(i+1))),r=next.find(r=>r.id===old?.id);if(!old||!r||!touched.has(r.id))continue;
  let person=ITERegisters.personOf(r,people),personState=ITERegisters.personRecordState(r,person);if(r.name!==old.name||r.detail!==old.detail){warnings.push("Pagina 67, riga "+(i+1)+": corso/addetto modificato; verificare manualmente la riga storica.");continue;}
  let [y0,y1]=bounds[i];if(r.date!==old.date)patches.push(box(67,"course-"+i+"-date",[304,y0,371,y1],date(r.date),{size:9}));
  if(r.due!==old.due)patches.push(box(67,"course-"+i+"-due",[373,y0,455.5,y1],date(r.due),{size:9}));
  if(personState||r.confirmed!==old.confirmed||r.status!==old.status)patches.push(box(67,"course-"+i+"-state",[458,y0,546,y1],r.status==="Dismesso / cessato"?"Voce cessata":personState||(r.confirmed?"Data verificata":"Da verificare"),{size:8}));
 }}
 return {patches,warnings,pages:[...new Set([page,...(linked[id]||[])])],touched:[...touched]};
}
return {supported,regions,guarded,linked,build,changedIds,same};
})();