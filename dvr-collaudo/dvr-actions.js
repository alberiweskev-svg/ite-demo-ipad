"use strict";
window.ITEActions=(()=>{
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])), $=id=>document.getElementById(id);
// Coordinates refer to the unchanged 114-page draft, not to the historical originals.
const rowCoords=[
 [108,161,231],[108,289.3,347.6],[108,406.1,464.5],[108,523,581.3],[108,639.8,698.2],
 [109,161,219.4],[109,277.9,336.2],[109,394.7,453.1],[109,511.6,569.9],[109,628.4,686.8],
 [110,161,219.4],[110,277.9,336.2],[110,394.7,453.1],[110,511.6,581.6],[110,639.8,698.2],
 [111,161,231],[111,289.3,347.6],[111,406.1,464.5],[111,523,581.3],[111,639.8,709.9],
 [112,161,219.4],[112,277.9,347.9],[112,406.1,476.1],[112,534.4,592.7],[112,651.2,709.6],
 [113,161,231],[113,289.3,347.6],[113,406.1,464.5]
];
function coords(id){let n=/^R(0[1-9]|1[0-9]|2[0-8])$/.exec(id||"");return n?rowCoords[+n[1]-1]:null;}
function printDate(s){return validDate(s)?s.split("-").reverse().join("/"):"Da definire";}
function patches(a){let c=coords(a.id);if(!c)throw Error("Scheda non riconosciuta nel programma di miglioramento.");let [page,y,z]=c;const W=595.3200073242188,H=841.9199829101562;function box(key,t,b,text,fallbackText){return {page,cell:a.id+"-"+key,origin:"action-v17",x:56.5/W,y:t/H,w:490.5/W,h:(b-t)/H,text,fallbackText,size:7.5,mode:"replace",background:[1,1,1],align:"left",structured:true,at:new Date().toISOString()};}
 let state="Stato: "+a.status+" | Priorità: "+(a.priority||"Da verificare")+" | Resp.: "+a.owner+" | Termine interno: "+printDate(a.due);
 let compact="Stato: "+a.status+" | Priorità: "+(a.priority||"Da verificare")+" | Termine interno: "+printDate(a.due)+" | Resp.: vedi fascicolo";
 let end="Esito dichiarato: "+a.status+" | Data riscontro: "+printDate(a.reviewDate);
 let evidence="Riscontro: "+(val(a.evidence)?"riferimento registrato":"da acquisire")+" | Azione: "+(val(a.action)?"registrata nel fascicolo":"da definire");
 return [box("state",y+.8,y+12.0,state,compact),box("result",z+.8,z+23.8,end+"\n"+evidence,end+"\n"+evidence)];}
const states=["Da verificare","Aperta","In lavorazione","In attesa di riscontro","Intervento verificato","Non applicabile motivato"];
const terminal=s=>["Intervento verificato","Non applicabile motivato"].includes(s);
const val=s=>String(s??"").trim();
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().slice(0,10)===s;
function transition(old,input,today){
 let status=input.status;if(!states.includes(status))throw Error("Stato non valido.");
 let owner=val(input.owner),action=val(input.action),notes=val(input.notes),evidence=val(input.evidence),reviewer=val(input.reviewer),due=val(input.due),reviewDate=val(input.reviewDate);
 if(due&&!validDate(due))throw Error("Data prevista non valida.");
 if(reviewDate&&(!validDate(reviewDate)||reviewDate>today))throw Error("Data verifica non valida.");
 if(!owner)throw Error("Indica il responsabile dell'azione.");
 if(["In lavorazione","In attesa di riscontro"].includes(status)&&!action)throw Error("Descrivi l'azione correttiva.");
 let questions=(old.questions||[]).map((q,i)=>({...q,value:input.answers?.[i]??q.value}));
 if(terminal(status)){
  if(!notes||!evidence||!reviewer||!reviewDate||!input.confirmed)throw Error("Per concludere occorrono motivazione, riscontro documentale, verificatore, data e conferma esplicita.");
  if(/^(da verificare|nessuno|non disponibile|-)$/i.test(evidence))throw Error("Indica un riscontro effettivo, non un promemoria.");
  if(questions.some(q=>!["Sì","No","Non applicabile"].includes(q.value)))throw Error("Rispondi a tutte le domande; motiva eventuali non applicabilità.");
  if(status==="Intervento verificato"&&!action)throw Error("Indica l'azione effettivamente eseguita.");
 }
 let next={...old,status,owner,action,notes,evidence,due,reviewer,reviewDate,questions,updated:today,confirmed:terminal(status)&&!!input.confirmed};
 const keys=["status","owner","action","notes","evidence","due","reviewer","reviewDate","questions","confirmed"];
 if(keys.every(k=>JSON.stringify(next[k]??"")===JSON.stringify(old[k]??"")))return old;
 next.history=[...(old.history||[]),{date:today,at:new Date().toISOString(),from:old.status||"Da verificare",to:status,previous:Object.fromEntries(keys.map(k=>[k,old[k]??""])),current:Object.fromEntries(keys.map(k=>[k,next[k]??""]))}];
 return next;
}
function classify(a,today){
 if(terminal(a.status)&&a.confirmed===true)return "Verificata";
 if(a.due&&validDate(a.due)&&a.due<today)return "Scaduta";
 if(a.due&&validDate(a.due)&&Math.round((Date.parse(a.due)-Date.parse(today))/86400000)<=30)return "Entro 30 giorni";
 return "Aperta / da verificare";
}
function summary(items,today){let counts={"Verificata":0,"Scaduta":0,"Entro 30 giorni":0,"Aperta / da verificare":0};for(let a of items)counts[classify(a,today)]++;return counts;}
function mount(slot,api){
 let items=api.items.slice(),selected=api.selected||"",filter="Tutte",dirty=false,saving=false;
 function render(){let today=api.today(),counts=summary(items,today),a=items.find(x=>x.id===selected),shown=items.filter(x=>filter==="Tutte"||classify(x,today)===filter);
 slot.innerHTML='<div class="panel"><h3>Programma di miglioramento e azioni correttive</h3><p class="hint">Le verifiche registrate sono dichiarazioni dell’utente. Non costituiscono attestazione di conformità o chiusura automatica del rischio. Le date sono termini interni, salvo diversa evidenza documentale.</p><div class="grid">'+Object.entries(counts).map(([k,v])=>'<button class="secondary" data-action-filter="'+E(k)+'"><span class="num">'+v+'</span>'+E(k)+'</button>').join("")+'</div><label>Filtro segnalazioni</label><select id="actFilter">'+["Tutte",...Object.keys(counts)].map(k=>'<option '+(filter===k?"selected":"")+'>'+E(k)+'</option>').join("")+'</select><label>Apri segnalazione ('+shown.length+')</label><select id="privateIssueSelect"><option value="">Seleziona...</option>'+shown.map(x=>'<option value="'+E(x.id)+'" '+(x===a?"selected":"")+'>'+E(x.id+" · "+x.title+" · "+x.status)+'</option>').join("")+'</select><div id="actDetail"></div></div>';
 function change(nextFilter,nextSelected){if(saving)return;if(dirty&&!confirm("Abbandonare le modifiche non salvate della segnalazione?")){renderChoice();return;}filter=nextFilter;selected=nextSelected;api.select(selected);dirty=false;render();}
 function renderChoice(){$("actFilter").value=filter;$("privateIssueSelect").value=selected;}
 slot.querySelectorAll("[data-action-filter]").forEach(b=>b.onclick=()=>change(b.dataset.actionFilter,""));$("actFilter").onchange=e=>change(e.target.value,"");$("privateIssueSelect").onchange=e=>change(filter,e.target.value);
 if(!a)return;
 let st=states.includes(a.status)?a.status:a.status==="Aperto"?"Aperta":"Da verificare",detail=$("actDetail");
 detail.innerHTML='<h3>'+E(a.id+" · "+a.title)+'</h3>'+(a.priority==="Immediata"?'<p class="warning">Priorità immediata: rispettare le prescrizioni di sicurezza. La registrazione di un esito non autorizza la ripresa di attività non verificate.</p>':'')+'<p>'+E(a.context)+'</p><p><strong>'+E(a.kind)+'</strong> · '+E(a.law)+'</p><p><strong>Cosa fare:</strong> '+E(a.do)+'</p><p><strong>Cosa non fare:</strong> '+E(a.dont)+'</p><p><strong>Riscontro richiesto:</strong> '+E(a.proof)+'</p><p>'+E(a.term_note)+'</p><div class="actions">'+[...new Set([...(a.pages||[]),coords(a.id)?.[0]].filter(Boolean))].map(n=>'<button class="secondary" data-act-page="'+n+'">Pagina '+n+'</button>').join("")+'</div>'+ (a.questions||[]).map((q,i)=>'<label>'+E(q.label)+'</label><select data-private-q="'+i+'">'+["Da verificare","Sì","No","Non applicabile"].map(v=>'<option '+(q.value===v?"selected":"")+'>'+v+'</option>').join("")+'</select>').join("")+
 '<label>Responsabile dell’azione</label><input id="actOwner" value="'+E(a.owner)+'"><label>Azione correttiva prevista o svolta</label><textarea id="actAction">'+E(a.action)+'</textarea><label>Termine interno / prossima verifica</label><input id="privateDue" type="date" value="'+E(a.due)+'"><label>Note, esito e motivazione</label><textarea id="privateNotes">'+E(a.notes)+'</textarea><label>Evidenza documentale (riferimento, non diagnosi)</label><textarea id="privateEvidence">'+E(a.evidence)+'</textarea><label>Stato</label><select id="actState">'+states.map(v=>'<option '+(v===st?"selected":"")+'>'+v+'</option>').join("")+'</select><div id="actClosure"><label>Verificatore</label><input id="actReviewer" value="'+E(a.reviewer)+'"><label>Data verifica</label><input id="actDate" type="date" value="'+E(a.reviewDate)+'"><label><input type="checkbox" id="actConfirmed" '+(a.confirmed?"checked":"")+'> Ho verificato il riscontro e le condizioni applicabili; la dichiarazione non sostituisce le verifiche di legge.</label></div><div class="actions"><button id="privateIssueSave">Salva segnalazione</button></div><p id="actFeedback" role="status" aria-live="polite"></p><h3>Storico modifiche</h3>'+((a.history||[]).slice().reverse().map(x=>'<div class="item"><div><strong>'+E(x.date+" · "+x.from+" → "+x.to)+'</strong><p>'+E(x.current?.action||"")+'</p><p class="hint">'+E(x.current?.reviewer||"")+'</p></div></div>').join("")||'<p class="hint">Nessuna variazione registrata.</p>');
 detail.querySelectorAll("input,textarea,select").forEach(n=>{n.addEventListener("input",()=>{dirty=true;});n.addEventListener("change",()=>{dirty=true;});});
 function closure(){ $("actClosure").hidden=!terminal($("actState").value); } $("actState").addEventListener("change",closure);closure();
 detail.querySelectorAll("[data-act-page]").forEach(b=>b.onclick=()=>{if(saving)return;if(dirty&&!confirm("Consultare la pagina senza salvare le modifiche?"))return;api.page(+b.dataset.actPage);});
 $("privateIssueSave").onclick=async()=>{if(saving)return;saving=true;$("privateIssueSave").disabled=true;try{let next=transition(a,{status:$("actState").value,owner:$("actOwner").value,action:$("actAction").value,due:$("privateDue").value,notes:$("privateNotes").value,evidence:$("privateEvidence").value,reviewer:$("actReviewer").value,reviewDate:$("actDate").value,confirmed:$("actConfirmed").checked,answers:[...detail.querySelectorAll("[data-private-q]")].map(x=>x.value)},api.today());if(next===a){$("actFeedback").textContent="Nessuna variazione.";return;}let all=items.map(x=>x.id===a.id?next:x);await api.save(all,a,next);items=all;dirty=false;filter="Tutte";render();$("actFeedback").textContent="Segnalazione salvata nello storico. Verificare anche le pagine del DVR interessate.";api.message("Segnalazione salvata.");}catch(e){let n=$("actFeedback");if(n){n.textContent=e.message;n.className="danger";}}finally{saving=false;let b=$("privateIssueSave");if(b)b.disabled=false;}};
 }
 render();return {canLeave:()=>!saving&&(!dirty||confirm("Abbandonare le modifiche non salvate della segnalazione?"))};
}
return {states,transition,classify,summary,mount,coords,patches};
})();