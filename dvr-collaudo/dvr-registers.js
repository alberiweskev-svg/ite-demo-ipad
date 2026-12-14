"use strict";
window.ITERegisters=(()=>{
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), $=id=>document.getElementById(id);
const defs={
S03:["Locale / zona","Uso e condizioni","Controllo o documento","Scadenza verifica"],
S04:["Veicolo / identificativo","Allestimento e utilizzo","Controllo / manutenzione","Prossimo controllo"],
S05:["Attrezzatura","Marca / modello / matricola","Controllo / manutenzione","Prossimo controllo"],
S06:["Prodotto / bombola","Quantità e deposito","SDS / misura di sicurezza","Prossima verifica"],
S07:["Attività / cantiere","Rischi e interferenze","Coordinamento / documento","Prossima verifica"],
S08:["Attività in quota / elettrica","Protezione e qualifiche","Verifica / evidenza","Prossima verifica"],
S09:["Attività gas / clima","Impianto / refrigerante / strumento","Procedura / evidenza","Prossima verifica"],
S10:["Attività FV / idraulica","Pressione / potenza / lavorazione","Misure / evidenza","Prossima verifica"],
S11:["Rischio / esposizione","Mansione e condizioni","Valutazione / misura","Prossima verifica"],
S12:["Impianto / presidio","Ubicazione / caratteristiche","Controllo / documento","Prossimo controllo"],
S13:["DPI","Tipo / modello / assegnazione","Consegna / verifica / addestramento","Prossima verifica"],
S14:["Adempimento sanitario","Addetto / mansione","Solo riferimento amministrativo del giudizio","Prossima verifica"],
S15:["Corso / abilitazione","Addetto / ruolo","Attestato / verifica applicabilità","Prossimo aggiornamento"],
S16:["Presidio / procedura","Ubicazione / responsabile","Controllo / evidenza","Prossima verifica"],
S17:["Adempimento / evento","Responsabile / riferimento","Azione e riscontro","Termine verificato"]
};
const clone=x=>JSON.parse(JSON.stringify(x));
function normalizeDoc(d,i){return {id:d.id||"DOC-"+(i+1),name:d.type||d.name||"Documento da identificare",detail:d.person||"",evidence:[d.note,d.attachment].filter(Boolean).join(" | "),date:d.date||"",due:d.due||"",confirmed:d.confirmed===true,status:"Attivo",source:"Documento già registrato",original:d};}
function seed(sections,docs){let r={};for(let id of Object.keys(defs)){let sec=sections.find(x=>x.id===id);r[id]=[];if(sec?.text)r[id].push({id:id+"-SRC",name:"Situazione già censita",detail:sec.text,evidence:"Dati dichiarati; dettaglio e riscontri da verificare",date:"",due:"",confirmed:false,status:"Da verificare",source:"Capitolo precedente"});}
const add=(id,name,detail="")=>r[id].push({id:id+"-ITEM-"+(r[id].length+1),name,detail,evidence:"Da verificare",date:"",due:"",confirmed:false,status:"Da verificare",source:"Voce ricavata dal capitolo precedente"});let vans=sections.find(x=>x.id==="S04")?.text||"",count=vans.match(/^\s*(\d+)\s+furgoni\b/i);if(count&&+count[1]<=30)for(let i=1;i<=+count[1];i++)add("S04","Furgone "+i,"Identificativo, targa e controlli da acquisire");let equipment=sections.find(x=>x.id==="S05")?.text||"";if(equipment){let first=equipment.split(".")[0];for(let name of first.split(/,\s*(?![^()]*\))/).map(t=>t.trim()).filter(Boolean))add("S05",name,"Marca, modello, matricola e controlli da verificare");}let dpi=sections.find(x=>x.id==="S13")?.text||"";if(dpi){let first=dpi.split(".")[0];for(let name of first.split(",").map(t=>t.trim()).filter(Boolean))add("S13",name,"Assegnazione, consegna e verifica da documentare");}
for(let i=0;i<docs.length;i++){let d=docs[i],id=/sanitari|idoneit|visita medica/i.test(d.type||"")?"S14":"S15";r[id].push(normalizeDoc(d,i));}
return r;}
function validate(x,today){if(!String(x.name||"").trim())throw Error("Inserisci la denominazione.");if(x.date&&x.date>today)throw Error("Data controllo futura.");if(x.date&&x.due&&x.due<x.date)throw Error("Scadenza precedente al controllo.");if(x.confirmed&&(!x.due||!String(x.evidence||"").trim()||/^(da verificare|non disponibile|nessuno|-)$/i.test(String(x.evidence).trim())))throw Error("Per confermare la scadenza occorrono data e riferimento verificabile.");if(x.status!=="Dismesso / cessato"&&x.end)throw Error("La data di cessazione va indicata solo per una voce cessata.");if(x.status==="Dismesso / cessato"&&(!x.end||x.end>today||(x.date&&x.end<x.date)))throw Error("Indica una data di cessazione valida.");}
const personalChapters=["S13","S14","S15"];
const norm=v=>String(v||"").trim().toLocaleLowerCase("it-IT").replace(/\s+/g," ");
function personOf(row,people){if(Object.prototype.hasOwnProperty.call(row,"personId"))return people.find(p=>p.id===row.personId)||null;let n=norm(row.original?.person||row.detail);if(!n)return null;let matches=people.filter(p=>norm(p.name)===n);return matches.length===1?matches[0]:null;}
function forPerson(reg,chapter,person,people){return (reg[chapter]||[]).filter(r=>personOf(r,people)?.id===person.id);}
function replacePersonRows(reg,chapter,person,people,rows){if(!personalChapters.includes(chapter))throw Error("Registro non personale.");let ids=new Set(forPerson(reg,chapter,person,people).map(r=>r.id)),next=rows.map(r=>({...r,personId:person.id}));let byId=new Map(next.map(r=>[r.id,r]));if(byId.size!==next.length)throw Error("Identificativo duplicato.");if([...ids].some(id=>!byId.has(id)))throw Error("Conservare le voci storiche: non eliminare i documenti.");if(next.some(r=>(reg[chapter]||[]).some(x=>x.id===r.id&&!ids.has(x.id))))throw Error("Voce appartenente ad altro addetto.");return {...reg,[chapter]:[...(reg[chapter]||[]).map(r=>ids.has(r.id)?byId.get(r.id):r),...next.filter(r=>!ids.has(r.id))]};}
// An old certificate remains historical evidence, not automatic readiness for a new employment period.
function personRecordState(row,person){
 if(!person)return "";
 if(person.active===false)return "Storico - cessato";
 const reactivated=(person.employmentHistory||[]).some(h=>h.event==="Riattivazione");
 if(reactivated&&(!row.date||!person.start||row.date<person.start))return "Riesame necessario";
 return "";
}
function deadlines(reg,today,people=[]){let all=[];for(let [chapter,rows] of Object.entries(reg||{})){for(let r of rows){if(r.status==="Dismesso / cessato")continue;let person=personalChapters.includes(chapter)?personOf(r,people):null;if(person?.active===false)continue;if(chapter==="S04"&&r.vehicle?.inspectionDue){let due=r.vehicle.inspectionDue,days=Math.round((Date.parse(due+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000);all.push({...r,id:r.id+"-REV",name:r.name+" – Revisione",due,chapter,days,classification:r.vehicle.inspectionRef?(days<0?"Scaduta":days<=30?"Entro 30 giorni":"Futura"):"Da confermare"});}if(!r.due)continue;let days=Math.round((Date.parse(r.due+"T00:00:00Z")-Date.parse(today+"T00:00:00Z"))/86400000);all.push({...r,chapter,days,personName:person?.name||"",classification:personRecordState(r,person)==="Riesame necessario"?"Da confermare - riattivazione":r.confirmed?(days<0?"Scaduta":days<=30?"Entro 30 giorni":"Futura"):"Da confermare"});}}return all.sort((a,b)=>a.due.localeCompare(b.due));}
const assetFields=[["brand","Marca"],["model","Modello"],["serial","Matricola / identificativo"],["purchase","Data acquisto"],["commission","Data messa in servizio"]];
function validCalendar(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||"")&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().slice(0,10)===s;}
function equipmentTransition(old,next,today,rows=[]){
 validate(next,today);
 let asset=Object.fromEntries(assetFields.map(([k])=>[k,String(next.asset?.[k]||"").trim()]));
 for(let k of ["purchase","commission"])if(asset[k]&&(!validCalendar(asset[k])||asset[k]>today))throw Error("Data acquisto o messa in servizio non valida.");
 for(let k of ["date","due","end"])if(next[k]&&!validCalendar(next[k]))throw Error("Data di controllo, scadenza o dismissione non valida.");
 if(asset.purchase&&asset.commission&&asset.commission<asset.purchase)throw Error("Messa in servizio precedente all’acquisto.");
 if(next.end&&[asset.purchase,asset.commission].some(v=>v&&v>next.end))throw Error("Dismissione precedente all’acquisto o alla messa in servizio.");
 if(asset.serial&&rows.some(r=>r.id!==next.id&&norm(r.asset?.serial)===norm(asset.serial)&&norm(r.asset?.brand)===norm(asset.brand)&&norm(r.asset?.model)===norm(asset.model)))throw Error("Matricola, marca e modello già registrati: aprire la scheda esistente.");
 if(old?.status==="Dismesso / cessato"&&next.status!=="Dismesso / cessato")throw Error("Attrezzatura dismessa: conservare lo storico. Registrare separatamente un eventuale nuovo ingresso dopo verifica.");
 let q={...next,asset};
 const keys=["name","detail","evidence","date","due","confirmed","status","end","asset"];
 const view=x=>Object.fromEntries(keys.map(k=>[k,k==="asset"?Object.fromEntries(assetFields.map(([a])=>[a,String(x.asset?.[a]||"")])):x[k]??""]));
 let before=old?view(old):null,after=view(q);
 if(old&&JSON.stringify(before)===JSON.stringify(after))return old;
 const event=!old?"Inserimento":old.status!==q.status&&q.status==="Dismesso / cessato"?"Dismissione":old.date!==q.date||old.evidence!==q.evidence||old.due!==q.due||old.confirmed!==q.confirmed?"Controllo / aggiornamento":"Variazione scheda";
 return {...q,assetHistory:[...(old?.assetHistory||[]),{recorded:today,at:new Date().toISOString(),event,before,after}]};
}
function equipmentFields(r){return '<h4>Identificazione attrezzatura</h4><p class="hint">Compila i dati disponibili senza inventare matricole o date.</p>'+assetFields.map(([k,label])=>'<label>'+E(label)+'</label><input id="asset-'+k+'" type="'+(["purchase","commission"].includes(k)?"date":"text")+'" value="'+E(r.asset?.[k]||"")+'">').join("")+'<h4>Storico attrezzatura</h4>'+((r.assetHistory||[]).slice().reverse().map(h=>'<p class="hint">'+E(h.recorded+" · "+h.event)+(h.after?.date?' · Controllo '+E(h.after.date):'')+'</p>').join("")||'<p class="hint">Nessun evento registrato.</p>');}
const materialFields=[["category","Tipologia"],["supplier","Produttore / fornitore"],["code","Codice prodotto / identificativo"],["quantity","Quantità rilevata"],["unit","Unità di misura"],["location","Ubicazione deposito"],["storage","Condizioni di stoccaggio dichiarate"],["sdsRef","Riferimento SDS"],["sdsDate","Data revisione SDS"],["hazards","Classificazione e indicazioni di pericolo da SDS"]];
const materialCategories=["Da verificare","Materiale non chimico","Prodotto chimico","Bombola gas","Refrigerante","Altro"];
const materialUnits=["","kg","L","pz","m³"];
function materialTransition(old,next,today){
 validate(next,today);
 let material=Object.fromEntries(materialFields.map(([k])=>[k,String(next.material?.[k]??"").trim()]));
 if(!material.category)material.category="Da verificare";
 if(!materialCategories.includes(material.category)||!materialUnits.includes(material.unit))throw Error("Tipologia o unità di misura non valida.");
 if(material.quantity!==""){
  let v=material.quantity.replace(",",".");
  if(!/^\d+(?:\.\d+)?$/.test(v)||!Number.isFinite(Number(v))||Number(v)<0)throw Error("Quantità non valida.");
  if(!material.unit)throw Error("Indicare l’unità di misura della quantità.");
  if(material.unit==="pz"&&!Number.isInteger(Number(v)))throw Error("Il numero di pezzi deve essere intero.");
  material.quantity=String(Number(v));
 }else if(material.unit)throw Error("Indicare la quantità oppure lasciare vuota anche l’unità.");
 for(let k of ["date","due","end"])if(next[k]&&!validCalendar(next[k]))throw Error("Data controllo, scadenza o cessazione non valida.");
 if(material.sdsDate&&(!validCalendar(material.sdsDate)||material.sdsDate>today))throw Error("Data revisione SDS non valida.");
 if(material.sdsDate&&!material.sdsRef)throw Error("Indicare il riferimento della scheda di sicurezza.");
 if(next.end&&material.sdsDate&&material.sdsDate>next.end)throw Error("Revisione SDS successiva alla cessazione: registrare il documento separatamente.");
 if(next.status==="Dismesso / cessato"&&material.quantity!==""&&Number(material.quantity)>0)throw Error("Quantità residua presente: verificare rimozione o trasferimento prima della cessazione.");
 if(old?.status==="Dismesso / cessato"&&next.status!=="Dismesso / cessato")throw Error("Voce cessata: creare una nuova registrazione per il rientro, conservando lo storico.");
 let q={...next,material};
 const keys=["name","detail","evidence","date","due","confirmed","status","end","material"];
 const view=x=>Object.fromEntries(keys.map(k=>[k,k==="material"?Object.fromEntries(materialFields.map(([a])=>[a,String(x.material?.[a]??(a==="category"?"Da verificare":""))])):x[k]??""]));
 let before=old?view(old):null,after=view(q);
 if(old&&JSON.stringify(before)===JSON.stringify(after))return old;
 const event=!old?"Inserimento":old.status!==q.status&&q.status==="Dismesso / cessato"?"Cessazione":old.material?.sdsRef!==material.sdsRef||old.material?.sdsDate!==material.sdsDate?"Aggiornamento SDS":"Variazione registro";
 return {...q,materialHistory:[...(old?.materialHistory||[]),{recorded:today,at:new Date().toISOString(),event,before,after}]};
}
function materialFieldsUI(r){return '<h4>Identificazione, deposito e SDS</h4><p class="hint">Quantità e classificazione dichiarate: riportare i dati dalla SDS e dalle verifiche effettive. Nessuna valutazione automatica della compatibilità o del rischio.</p>'+materialFields.map(([k,label])=>{let v=r.material?.[k]??(k==="category"?"Da verificare":"");return '<label>'+E(label)+'</label>'+((k==="category"||k==="unit")?'<select id="mat-'+k+'">'+(k==="category"?materialCategories:materialUnits).map(t=>'<option value="'+E(t)+'" '+(t===v?'selected':'')+'>'+E(t||"Seleziona")+'</option>').join("")+'</select>':'<input id="mat-'+k+'" type="'+(k==="sdsDate"?"date":"text")+'" value="'+E(v)+'">');}).join("")+'<h4>Storico prodotto</h4>'+((r.materialHistory||[]).slice().reverse().map(h=>'<p class="hint">'+E(h.recorded+" · "+h.event)+'</p>').join("")||'<p class="hint">Nessun evento registrato.</p>');}
const vehicleFields=[["brand","Marca"],["model","Modello"],["plate","Targa"],["vin","Telaio"],["entry","Data ingresso in flotta"],["odometer","Chilometri rilevati"],["inspection","Ultima revisione"],["inspectionDue","Prossima revisione (documentata)"],["inspectionRef","Riferimento revisione"],["fittings","Allestimenti e fissaggi"],["cargo","Materiali, attrezzature e bombole trasportati"],["safety","Presidi di sicurezza a bordo"]];
function vehicleTransition(old,next,today,rows=[]){
 validate(next,today);
 let vehicle=Object.fromEntries(vehicleFields.map(([k])=>[k,String(next.vehicle?.[k]??"").trim()]));
 vehicle.plate=vehicle.plate.toUpperCase().replace(/\s+/g,"");vehicle.vin=vehicle.vin.toUpperCase().replace(/\s+/g,"");
 for(let k of ["entry","inspection","inspectionDue"])if(vehicle[k]&&(!validCalendar(vehicle[k])||(k!=="inspectionDue"&&vehicle[k]>today)))throw Error("Data veicolo non valida.");
 for(let k of ["date","due","end"])if(next[k]&&!validCalendar(next[k]))throw Error("Data controllo o dismissione non valida.");
 if(vehicle.inspectionDue&&vehicle.inspection&&vehicle.inspectionDue<vehicle.inspection)throw Error("Prossima revisione precedente all’ultima revisione.");
 if(vehicle.inspectionDue&&!vehicle.inspectionRef)throw Error("Indicare il riferimento documentale della scadenza revisione.");
 if(next.end&&[vehicle.entry,vehicle.inspection].some(v=>v&&v>next.end))throw Error("Dismissione precedente a un evento registrato.");
 if(vehicle.odometer!==""&&(!/^\d+$/.test(vehicle.odometer)||!Number.isSafeInteger(Number(vehicle.odometer))))throw Error("Chilometraggio non valido.");
 if(vehicle.odometer!=="")vehicle.odometer=String(Number(vehicle.odometer));
 if(rows.some(r=>r.id!==next.id&&((vehicle.plate&&String(r.vehicle?.plate||"").toUpperCase().replace(/\s+/g,"")===vehicle.plate)||(vehicle.vin&&String(r.vehicle?.vin||"").toUpperCase().replace(/\s+/g,"")===vehicle.vin))))throw Error("Targa o telaio già registrati: aprire la scheda esistente.");
 if(old?.status==="Dismesso / cessato"&&next.status!=="Dismesso / cessato")throw Error("Veicolo dismesso: rimessa in servizio da gestire separatamente dopo verifica.");
 let q={...next,vehicle};
 const keys=["name","detail","evidence","date","due","confirmed","status","end","vehicle"];
 const view=x=>Object.fromEntries(keys.map(k=>[k,k==="vehicle"?Object.fromEntries(vehicleFields.map(([a])=>[a,String(x.vehicle?.[a]??"")])):x[k]??""]));
 let before=old?view(old):null,after=view(q);
 if(old&&JSON.stringify(before)===JSON.stringify(after))return old;
 const event=!old?"Inserimento":old.status!==q.status&&q.status==="Dismesso / cessato"?"Dismissione":old.vehicle?.inspection!==vehicle.inspection||old.vehicle?.inspectionDue!==vehicle.inspectionDue?"Revisione / aggiornamento":old.date!==q.date||old.evidence!==q.evidence||old.due!==q.due?"Manutenzione / controllo":"Variazione scheda";
 return {...q,vehicleHistory:[...(old?.vehicleHistory||[]),{recorded:today,at:new Date().toISOString(),event,before,after}]};
}
function vehicleFieldsUI(r){return '<h4>Anagrafica automezzo</h4><p class="hint">Scadenze da documenti effettivi. Nessun calcolo automatico degli obblighi di revisione o di trasporto.</p>'+vehicleFields.map(([k,label])=>'<label>'+E(label)+'</label><input id="veh-'+k+'" type="'+(["entry","inspection","inspectionDue"].includes(k)?"date":"text")+'" value="'+E(r.vehicle?.[k]||"")+'">').join("")+'<h4>Storico automezzo</h4>'+((r.vehicleHistory||[]).slice().reverse().map(h=>'<p class="hint">'+E(h.recorded+" · "+h.event)+(h.after?.date?' · Controllo '+E(h.after.date):'')+'</p>').join("")||'<p class="hint">Nessun evento registrato.</p>');}
const dpiFields=[["brand","Marca"],["model","Modello"],["serial","Matricola / lotto"],["size","Taglia"],["quantity","Quantità"],["delivery","Data consegna"],["deliveryRef","Riferimento verbale di consegna"],["training","Data addestramento (se applicabile)"],["trainingRef","Riferimento addestramento"],["withdrawal","Motivo ritiro / sostituzione"],["replacementRef","Riferimento nuova scheda DPI"]];
function dpiTransition(old,next,today,people=[]){
 validate(next,today);
 let dpi=Object.fromEntries(dpiFields.map(([k])=>[k,String(next.dpi?.[k]??"").trim()]));
 for(let k of ["delivery","training"])if(dpi[k]&&(!validCalendar(dpi[k])||dpi[k]>today))throw Error("Data consegna o addestramento non valida.");
 for(let k of ["date","due","end"])if(next[k]&&!validCalendar(next[k]))throw Error("Data controllo, scadenza o ritiro non valida.");
 if(dpi.quantity!==""&&(!/^\d+$/.test(dpi.quantity)||!Number.isSafeInteger(Number(dpi.quantity))||Number(dpi.quantity)<1))throw Error("Indicare una quantità intera positiva.");
 if(dpi.quantity!=="")dpi.quantity=String(Number(dpi.quantity));
 if(dpi.deliveryRef&&!dpi.delivery)throw Error("Indicare la data della consegna.");
 if(dpi.trainingRef&&!dpi.training)throw Error("Indicare la data dell’addestramento.");
 let previous=old?personOf(old,people):null,person=personOf(next,people);
 if(next.personId&&!person)throw Error("Addetto non trovato.");
 if(previous&&previous.id!==person?.id&&old.dpi?.delivery)throw Error("Consegna già registrata: ritirare il DPI e creare una nuova scheda per il nuovo addetto.");
 if(dpi.delivery&&!person)throw Error("Associare un addetto alla consegna.");
 if(person&&dpi.delivery&&person.start&&dpi.delivery<person.start&&(!old||old.dpi?.delivery!==dpi.delivery))throw Error("Consegna antecedente all’ingresso attuale: verificare lo storico.");
 if(person?.active===false&&dpi.delivery&&(!person.end||dpi.delivery>person.end))throw Error("Consegna incompatibile con la cessazione dell’addetto.");
 if(person?.active===false&&next.status==="Attivo"&&(!old||old.status!=="Attivo"||old.dpi?.delivery!==dpi.delivery||previous?.id!==person.id))throw Error("Non assegnare nuovi DPI a un addetto cessato.");
 if(next.end&&[dpi.delivery,dpi.training].some(v=>v&&v>next.end))throw Error("Ritiro precedente a consegna o addestramento.");
 if(next.status==="Dismesso / cessato"&&!dpi.withdrawal)throw Error("Indicare il motivo del ritiro o della sostituzione.");
 if(old?.status==="Dismesso / cessato"&&next.status!=="Dismesso / cessato")throw Error("Scheda ritirata: creare una nuova assegnazione conservando lo storico.");
 if(dpi.replacementRef&&next.status!=="Dismesso / cessato")throw Error("Indicare il riferimento sostitutivo sulla scheda ritirata.");
 let q={...next,dpi};
 const keys=["name","detail","evidence","date","due","confirmed","status","end","personId","dpi"];
 const view=x=>Object.fromEntries(keys.map(k=>[k,k==="dpi"?Object.fromEntries(dpiFields.map(([a])=>[a,String(x.dpi?.[a]??"")])):k==="personId"?(personOf(x,people)?.id||""):x[k]??""]));
 let before=old?view(old):null,after=view(q);
 if(old&&JSON.stringify(before)===JSON.stringify(after))return old;
 const event=!old?"Inserimento":old.status!==q.status&&q.status==="Dismesso / cessato"?(dpi.replacementRef?"Sostituzione":"Ritiro"):old.dpi?.delivery!==dpi.delivery||old.dpi?.deliveryRef!==dpi.deliveryRef?"Consegna / aggiornamento":"Controllo / variazione";
 return {...q,dpiHistory:[...(old?.dpiHistory||[]),{recorded:today,at:new Date().toISOString(),event,before,after}]};
}
function dpiFieldsUI(r){return '<h4>Identificazione e consegna DPI</h4><p class="hint">La consegna e l’addestramento devono avere un riscontro effettivo. Una scheda compilata non equivale a un verbale firmato.</p>'+dpiFields.map(([k,label])=>'<label>'+E(label)+'</label><input id="dpi-'+k+'" type="'+(["delivery","training"].includes(k)?"date":"text")+'" value="'+E(r.dpi?.[k]||"")+'">').join("")+'<h4>Storico DPI</h4>'+((r.dpiHistory||[]).slice().reverse().map(h=>'<p class="hint">'+E(h.recorded+" · "+h.event)+(h.after?.dpi?.delivery?' · Consegna '+E(h.after.dpi.delivery):'')+'</p>').join("")||'<p class="hint">Nessun evento registrato.</p>');}
function mount(slot,opts){let rows=clone(opts.rows||[]),draft=null;const people=opts.people||[];const labels=defs[opts.chapter];if(!labels)return;function render(){slot.innerHTML='<div class="panel"><h3>Registro del capitolo</h3><p class="hint">I dati già dichiarati sono conservati. Aggiungi o modifica singole voci; non cancellare quelle cessate. Una scadenza proposta non è una scadenza normativa verificata.</p>'+rows.map(r=>'<div class="item"><div style="max-width:100%;overflow-wrap:anywhere"><strong>'+E(r.name)+'</strong><p style="white-space:pre-wrap">'+E(r.detail)+'</p>'+(opts.chapter==="S05"&&r.asset?'<p class="hint">'+E([r.asset.brand,r.asset.model,r.asset.serial].filter(Boolean).join(" · "))+'</p>':'')+'<span class="hint">'+E(r.status)+(personOf(r,people)? " · "+E(personOf(r,people).name)+(personOf(r,people).active===false?" (cessato)":""):"")+(r.due?' · '+E(r.due)+(r.confirmed?' (confermata)':' (da confermare)'):'')+'</span></div><button class="secondary" data-reg-edit="'+E(r.id)+'">Modifica voce</button></div>').join("")+'<button id="regAdd">Nuova voce</button><div id="regEditor"></div></div>';slot.querySelectorAll("[data-reg-edit]").forEach(b=>b.onclick=()=>editor(rows.find(r=>r.id===b.dataset.regEdit)));$("regAdd").onclick=()=>editor({id:opts.chapter+"-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)),name:"",detail:"",evidence:"",date:"",due:"",confirmed:false,status:"Da verificare",end:"",source:"Inserimento manuale"});}
function editor(r){if(draft&&!confirm("Abbandonare la voce non confermata?"))return;draft=clone(r);opts.onEditing(true);let el=$("regEditor");el.innerHTML='<div class="panel"><label>'+E(labels[0])+'</label><input id="regName" value="'+E(r.name)+'">'+(personalChapters.includes(opts.chapter)&&!opts.personId?'<label>Addetto collegato (se pertinente)</label><select id="regPerson"><option value="">Non associato</option>'+people.map(p=>'<option value="'+E(p.id)+'" '+(personOf(r,people)?.id===p.id?'selected':'')+'>'+E(p.name)+(p.active===false?' (cessato)':'')+'</option>').join('')+'</select>':'')+'<label>'+E(labels[1])+'</label><textarea id="regDetail">'+E(r.detail)+'</textarea>'+(opts.chapter==="S05"?equipmentFields(r):opts.chapter==="S06"?materialFieldsUI(r):opts.chapter==="S04"?vehicleFieldsUI(r):opts.chapter==="S13"?dpiFieldsUI(r):"")+'<label>'+E(labels[2])+'</label><textarea id="regEvidence">'+E(r.evidence)+'</textarea><label>Data controllo / documento (se nota)</label><input id="regDate" type="date" value="'+E(r.date)+'"><label>'+E(labels[3])+'</label><input id="regDue" type="date" value="'+E(r.due)+'"><label><input id="regConfirmed" type="checkbox" '+(r.confirmed?'checked':'')+'> Data verificata con evidenza</label><label>Stato</label><select id="regStatus">'+["Attivo","Da verificare","Dismesso / cessato"].map(t=>'<option '+(r.status===t?'selected':'')+'>'+t+'</option>').join("")+'</select><label>Data cessazione / dismissione (se applicabile)</label><input id="regEnd" type="date" value="'+E(r.end)+'"><div class="actions"><button id="regSave">Conferma voce</button><button class="secondary" id="regCancel">Annulla</button></div><p id="regError" class="danger" role="status"></p></div>';$("regCancel").onclick=()=>{draft=null;opts.onEditing(false);render()};$("regSave").onclick=()=>{try{let x={...draft,name:$("regName").value.trim(),detail:$("regDetail").value.trim(),evidence:$("regEvidence").value.trim(),date:$("regDate").value,due:$("regDue").value,confirmed:$("regConfirmed").checked,status:$("regStatus").value,end:$("regEnd").value};if(opts.personId)x.personId=opts.personId;else if($("regPerson"))x.personId=$("regPerson").value||"";if(personalChapters.includes(opts.chapter)){let linked=personOf(x,people);if(linked&&!x.detail.trim())x.detail=linked.name;}let i=rows.findIndex(y=>y.id===x.id);if(opts.chapter==="S05"){x.asset=Object.fromEntries(assetFields.map(([k])=>[k,$("asset-"+k).value]));x=equipmentTransition(i<0?null:rows[i],x,opts.today,rows);}else if(opts.chapter==="S06"){x.material=Object.fromEntries(materialFields.map(([k])=>[k,$("mat-"+k).value]));x=materialTransition(i<0?null:rows[i],x,opts.today);}else if(opts.chapter==="S04"){x.vehicle=Object.fromEntries(vehicleFields.map(([k])=>[k,$("veh-"+k).value]));x=vehicleTransition(i<0?null:rows[i],x,opts.today,rows);}else if(opts.chapter==="S13"){x.dpi=Object.fromEntries(dpiFields.map(([k])=>[k,$("dpi-"+k).value]));x=dpiTransition(i<0?null:rows[i],x,opts.today,people);}else validate(x,opts.today);if(i<0)rows.push(x);else rows[i]=x;draft=null;opts.onEditing(false);opts.onChange(clone(rows));render();}catch(e){$("regError").textContent=e.message;}};}
render();}
function summary(slot,reg,today,people=[]){let list=deadlines(reg,today,people);slot.innerHTML='<div class="panel"><h3>Scadenzario aziendale</h3><p class="hint">Controllo interno: nessuna scadenza viene inventata o calcolata automaticamente. Quelle non confermate devono essere verificate.</p>'+list.map(x=>'<div class="item"><div><strong>'+E(x.name)+'</strong><p>'+E(x.personName?x.personName+' · '+x.detail:x.detail)+'</p><span>'+E(x.due)+' · '+E(x.classification)+'</span></div></div>').join("")+(list.length?"":"<p>Nessuna data registrata.</p>")+'</div>';}
return {defs,seed,validate,deadlines,mount,summary,personalChapters,personOf,forPerson,replacePersonRows,personRecordState,equipmentTransition,assetFields,materialTransition,materialFields,vehicleTransition,vehicleFields,dpiTransition,dpiFields};
})();