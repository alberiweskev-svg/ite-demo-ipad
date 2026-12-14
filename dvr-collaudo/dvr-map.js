"use strict";
window.ITEMap=(()=>{
const WIDTH=595.3200073242188,HEIGHT=841.9199829101562;
const masterHash="e6c04c0e690e9f83f119446736350de360efab195517e4a9a303e24057665808";
const defs={ragione:[206.5,220],attivita:[220,245],rappresentante:[245,258],contatti:[258,280],sedeLegale:[301.5,314.5],piva:[314.5,327.5],sedeOperativa:[361.5,375],asl:[401.5,415.5],dl:[435.5,449.5],rspp:[449.5,462.5],mc:[462.5,475.5],rls:[475.5,489],ps:[489,502.5],ai:[502.5,515.5],ateco:[549.5,562.8]};
const white=[1,1,1],green=[.86,.92,.86],blue=[.6,.8,1];
const portraitHeaders=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,32,33,34,35,61,62,63],landscapeHeaders=[30,31,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60];
function box(page,id,xy,text,opts={}){let [x0,y0,x1,y1]=xy,W=landscapeHeaders.includes(page)?HEIGHT:WIDTH,H=landscapeHeaders.includes(page)?WIDTH:HEIGHT;return {page,cell:id,origin:"mapped-v11",x:x0/W,y:y0/H,w:(x1-x0)/W,h:(y1-y0)/H,text:String(text??""),size:opts.size||8,mode:"replace",background:opts.background||white,align:opts.align||"center",structured:true,bold:!!opts.bold,at:new Date().toISOString()};}
function cell(k,range,value){return box(24,"field-"+k,[204,range[0]+.4,538,range[1]-.4],value,{size:8});}
function validateSites(old,next){
 for(const k of ["sedeLegale","sedeOperativa"]){
  if(!Object.prototype.hasOwnProperty.call(next,k))continue;
  const previous=String(old[k]??"").trim(),value=String(next[k]??"").trim();
  if(previous===value)continue;
  if(!value)throw Error("Non cancellare la "+(k==="sedeLegale"?"sede legale":"sede operativa")+": inserire il nuovo indirizzo completo.");
  if(/[\r\n]/.test(value))throw Error("Inserire l’indirizzo su una sola riga.");
 }
}
function fields(old,next){validateSites(old,next);let out=[],changed=[],warnings=[];for(let k of Object.keys(next)){if(String(old[k]??"")===String(next[k]??""))continue;changed.push(k);let v=next[k];if(defs[k])out.push(cell(k,defs[k],v));if(k==="sedeLegale"||k==="ragione"){for(let n of [...portraitHeaders,...landscapeHeaders]){let dx=landscapeHeaders.includes(n)?112.56:0;if(k==="sedeLegale"){let p=box(n,"header-sede-"+n,[62+dx,47.5,229+dx,60],String(v).toUpperCase(),{size:8});p.fallbackText="SEDE LEGALE: VEDI P. 24";p.requiredFit=true;out.push(p);}else {out.push(box(n,"header-name-"+n,[62+dx,37,229+dx,47.5],String(v).toUpperCase(),{size:8}));out.push(box(n,"header-brand-"+n,[374+dx,39,540+dx,55],String(v).toUpperCase(),{size:9,bold:true}));}}if(k==="ragione")out.push(box(1,"cover-name",[79,95,537,195],String(v).toUpperCase(),{background:blue,size:24,bold:true}));}if(k==="piva")out.push(cell("piva-operativa",[375.5,388.4],v));if(k==="sedeOperativa")out.push(box(1,"sedeOperativa",[79,338,537,358],v,{background:blue,size:10}));if(k==="sedeLegale")out.push(box(1,"sedeLegale",[79,358,537,386],"Sede legale: "+v,{background:blue,size:10}));if(k==="mc")out.push(box(66,"mc",[59,267,275,321],v,{background:green,size:10}));if(k==="rls")out.push(box(66,"rls",[327,267,543,321],v,{background:green,size:10}));if(k==="ps")out.push(box(66,"ps",[59,403,275,461],v,{background:green,size:10}));if(k==="ai")out.push(box(66,"ai",[327,403,543,461],v,{background:green,size:10}));if(k==="preposto")out.push(box(66,"preposto",[56,674,542,706],"Preposto: "+v,{align:"left",size:9}));}
if(changed.includes("dl")||changed.includes("rspp")){if(next.dl&&next.rspp)out.push(box(66,"dl-rspp",[199,149,395,192],"DL: "+next.dl+"\nRSPP: "+next.rspp,{background:green,size:9}));else warnings.push("Pagina 66: confermare entrambi i ruoli DL e RSPP prima di aggiornare il riquadro comune.");}for(let p of out)if(["field-sedeLegale","field-sedeOperativa","sedeLegale","sedeOperativa"].includes(p.cell))p.requiredFit=true;
if(changed.includes("sedeOperativa"))warnings.push("Sede operativa modificata: riesaminare luoghi di lavoro, impianti, presidi ed emergenze (S03, S12, S16). La variazione anagrafica non aggiorna automaticamente le valutazioni dei rischi.");
return {patches:out,changed,warnings};}
function roster(before,after){
 let a=before.filter(p=>p.active!==false),b=after.filter(p=>p.active!==false),out=[],warnings=[];
 const ys=[220,247,300,328,363,400,437,483,517,545],xs=[72.4,225.2,378,530.2];
 // The last physical row becomes an explicit overflow notice; never silently truncate.
 function projected(list,max,page){
  let rows=list.slice(0,list.length>max?max-1:max).map(p=>[page===65?p.name.toUpperCase():p.name,p.role,String(p.hours)+(page===65?" ore settimanali":" h/settimana")]);
  if(list.length>max)rows.push(["Altri "+(list.length-max+1)+" addetti","ELENCO PARZIALE - vedi fascicolo",""]);
  return rows;
 }
 for(let page of [29,65]){
  let max=page===29?5:9,prev=projected(a,max,page),next=projected(b,max,page);
  if(b.length>max)warnings.push("Pagina "+page+": elenco parziale segnalato nel PDF. Consultare il fascicolo completo e raccordare manualmente.");
  for(let i=0;i<Math.max(prev.length,next.length);i++){
   let x=prev[i]||["","",""],y=next[i]||["","",""];
   for(let j=0;j<3;j++){
    if(x[j]===y[j])continue;
    let r=page===65?[xs[j]+1,ys[i]+1,xs[j+1]-1,ys[i+1]-1]:[[57,192,447][j]+1,177+24*i+1,[192,447,547][j]-1,177+24*(i+1)-1];
    let patch=box(page,"roster-"+page+"-"+i+"-"+j,r,y[j],{align:"left",size:9});
    if(y[j])patch.fallbackText="Vedi fascicolo";
    out.push(patch);
   }
  }
 }
 if(a.length!==b.length){
  out.push(cell("organico",[388.8,401.8],b.length+" addetti dichiarati"));
  out.push(box(65,"roster-count",[55,115,540,146],"Organico attuale dichiarato: "+b.length+" addetti. Inquadramento e computo normativo da verificare. Elenco e storico nel fascicolo.",{align:"left",size:9}));
 }
 if(JSON.stringify(a.map(x=>[x.name,x.role]))!==JSON.stringify(b.map(x=>[x.name,x.role]))){
  let lines=b.map(p=>p.name+" - "+p.role);
  let p=box(66,"roster-list",[127,538,478,642],lines.join("\n")||"Nessun addetto attivo dichiarato",{background:green,size:9});
  p.fallbackText="Organico dichiarato: "+b.length+" addetti. Elenco completo nel fascicolo. Raccordo manuale necessario.";
  out.push(p);
 }
 if(JSON.stringify(before)!==JSON.stringify(after)){
  const fmt=d=>d?d.split("-").reverse().join("/"):"Da accertare";
  const line=p=>p.name+" - "+p.role+" | Dal "+fmt(p.start)+" | "+(p.active?"In corso":"Al "+fmt(p.end))+(p.datesPending?" (date da accertare)":"")+(p.hours!==""&&p.hours!=null?" | "+p.hours+" h/settimana":"");
  const history=after.filter(p=>p.active===false);
  let t=["ORGANICO ATTUALE - "+b.length+" addetti dichiarati",...b.map(line),"","STORICO NON PIU IN ORGANICO - "+history.length,...history.map(line),"","Corsi, DPI, adempimenti sanitari e fonti: consultare i fascicoli individuali. Le voci storiche sotto riportate non attestano la formazione attuale."].join("\n");
  let p=box(107,"roster-history",[52,137,550,492],t,{align:"left",size:9});
  p.fallbackText="ORGANICO ATTUALE: "+b.length+" addetti. STORICO: "+history.length+" ex addetti. Elenco nominativo completo, periodi e documenti nel registro digitale. Raccordo manuale dell’allegato necessario.";
  p.requiredFit=true;out.push(p);
  warnings.push("Riesaminare i riferimenti nominativi nelle pagine 27, 33, 35, 62 e negli allegati 103-106, 108-113; le nomine 68-70 non sono aggiornate automaticamente e richiedono riscontri. Le pagine 68-69 dello storico 2023 restano immutate.");
 }
 return {patches:out,warnings};
}
function revision(seq,date,reason){let day=date.split("-").reverse().join("/"),n=String(seq).padStart(2,"0");return [box(1,"rev-cover",[79,390,537,408],"BOZZA REV. "+n+" - "+day+" - NON EMESSA",{size:10}),box(3,"rev-num",[73,703,163,758],n,{size:10}),box(3,"rev-date",[166,703,281,758],day+"\nPROPOSTA",{size:8}),box(3,"rev-reason",[284,703,523,758],(reason||"Aggiornamento aziendale")+"\nBOZZA non emessa. Storico completo nel registro copie.",{size:8})];}
function merge(old,added){let out=old.slice();for(let p of added){out=out.filter(q=>!(q.origin===p.origin&&q.cell===p.cell));out.push(p);}return out;}
function fit(p,font,r,wrap){let size=p.size;for(;size>=7;size-=.5){let lines;try{lines=wrap(p.text,font,size,r.w-4);}catch(e){continue;}let height=lines.length*size*1.12+2;if(height<=r.h)return {size,lines};}throw Error("Dato troppo lungo per il campo "+p.cell+" a pagina "+p.page+". Modifica il campo manualmente.");}
return {masterHash,fields,validateSites,roster,revision,merge,fit};
})();