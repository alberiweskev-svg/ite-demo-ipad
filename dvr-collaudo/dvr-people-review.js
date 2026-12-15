"use strict";
window.ITEPeopleReview=(()=>{
const reviewPages=[24,27,29,33,35,62,65,66,67,68,69,70,103,104,105,106,107,108,109,110,111,112,113];
function norm(s){return String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("it-IT").replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");}
function pattern(people){
 const entries=people.map(p=>({id:p.id,name:p.name,active:p.active!==false,tokens:norm(p.name).split(" ").filter(Boolean)})).filter(p=>p.tokens.length>=2);
 const owners=new Map();for(const p of entries)for(const t of new Set(p.tokens))owners.set(t,(owners.get(t)||0)+1);
 return entries.map(p=>({...p,full:[...new Set([p.tokens.join(" "),p.tokens.slice().reverse().join(" "),p.tokens.slice(1).concat(p.tokens[0]).join(" ")])],partial:p.tokens.filter(t=>t.length>=4&&owners.get(t)===1)}));
}
function inspect(text,page,patterns){
 const hay=" "+norm(text)+" ",has=s=>hay.includes(" "+s+" ");
 const hits=[];
 for(const p of patterns){let full=p.full.some(has),tokens=p.partial.filter(has);if(full||tokens.length)hits.push({id:p.id,name:p.name,active:p.active,kind:full?"Nominativo completo":"Riferimento parziale da verificare",tokens:full?[]:tokens});}
 if(!hits.length&&!reviewPages.includes(page))return null;
 return {page,kind:page===3?"Registro storico - conservare":page>=68&&page<=70?"Nomina - verificare incarichi": [24,29,65,66,107].includes(page)?"Organico - confrontare con schede":reviewPages.includes(page)?"Raccordo da verificare":"Riferimento nel testo base",hits};
}
async function scan(doc,people,alive=()=>true){
 if(!doc||!Number.isInteger(doc.numPages)||doc.numPages<1)throw Error("PDF base non disponibile.");
 const patterns=pattern(people),rows=[],failures=[],withoutText=[];
 for(let n=1;n<=doc.numPages;n++){
  if(!alive())throw Error("Sessione cambiata: controllo interrotto.");
  try{
   const pg=await doc.getPage(n),text=await pg.getTextContent();
   const content=text.items.map(x=>x.str||"").join(" ");
   if(!norm(content)){withoutText.push(n);continue;}
   const row=inspect(content,n,patterns);
   if(row)rows.push(row);
  }catch(err){failures.push(n);}
 }
 if(!alive())throw Error("Sessione cambiata: controllo interrotto.");
 return {pages:doc.numPages,rows,failures,withoutText};
}
return {reviewPages,norm,pattern,inspect,scan};
})();
