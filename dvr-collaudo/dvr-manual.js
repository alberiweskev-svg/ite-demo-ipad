"use strict";
window.ITEManual=(()=>{
function protectedPage(n){return n<=3||(n>=108&&n<=113);}
function overlaps(a,b){return a.page===b.page&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function validate(p,patches,index,privateMode){
 if(!Number.isInteger(p.page)||p.page<1)throw Error("Pagina non valida.");
 if(privateMode&&protectedPage(p.page))throw Error("Copertina, registro revisioni e programma di miglioramento sono gestiti automaticamente. Usa i capitoli o le segnalazioni.");
 if(![p.x,p.y,p.w,p.h].every(Number.isFinite)||p.x<0||p.y<0||p.w<.005||p.h<.005||p.x+p.w>1.000001||p.y+p.h>1.000001)throw Error("Seleziona un riquadro valido all'interno della pagina.");
 if(!p.text?.trim()||p.text.length>4000||!Number.isFinite(p.size)||p.size<7||p.size>18||!["replace","note"].includes(p.mode))throw Error("Inserisci testo valido (max 4000 caratteri) e dimensione da 7 a 18 pt.");
 if(index>=0&&(!patches[index]||patches[index].structured||patches[index].page!==p.page))throw Error("Campo gestito dal capitolo guidato o modifica non più disponibile.");
 if(patches.some((q,i)=>i!==index&&overlaps(p,q)))throw Error("Il riquadro si sovrappone a una modifica già salvata. Modifica quella esistente o usa il capitolo collegato.");
}
function fingerprint(p,index,reason){return JSON.stringify([p.page,p.x,p.y,p.w,p.h,p.text,p.size,p.mode,index,reason]);}
function pending(g,page,reason,date){let n=JSON.parse(JSON.stringify(g)),id="MANUAL-"+page,old=(n.pending||[]).find(x=>x.id===id);n.pending=[...(n.pending||[]).filter(x=>x.id!==id),{id,title:"Modifica manuale pagina "+page,date,notes:[old?.notes,reason].filter(Boolean).join("\n"),pages:[page],autoPages:[],warnings:["Controllare la coerenza con i dati strutturati e gli allegati. La modifica è grafica, non una cancellazione del testo sottostante."],checkedPages:[],status:"Da raccordare al PDF"}];return n;}
return {protectedPage,overlaps,validate,fingerprint,pending};
})();