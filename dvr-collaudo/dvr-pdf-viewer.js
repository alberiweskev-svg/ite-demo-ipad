"use strict";
window.ITEPdfViewer=(()=>{
function mount(slot,opts){
 let closed=false,task=null,doc=null,url=null,page=1,count=0,pending=false,current=null,renderTask=null;
 const make=(tag,text,cls)=>{let n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const root=make("section","","pdf-reader"),title=make("h3","Consulta documento PDF"),label=make("label","Documento da visualizzare"),select=make("select"),name=make("p","","hint"),bar=make("div","","pdf-reader-nav"),prev=make("button","‹ Indietro","secondary"),next=make("button","Avanti ›","secondary"),num=make("input"),total=make("span","/ —"),go=make("button","Vai"),status=make("p","","hint"),canvas=make("canvas"),links=make("div","","actions"),open=make("a","Apri PDF nel browser","btn"),download=make("a","Esporta PDF","btn");
 const sources=opts.choices||[];
 select.setAttribute("aria-label","Documento da visualizzare");label.appendChild(select);
 for(const item of sources){let op=make("option",item.label);op.value=item.id;select.appendChild(op);}
 num.type="number";num.min="1";num.step="1";num.value="1";num.setAttribute("aria-label","Numero pagina");num.inputMode="numeric";
 prev.setAttribute("aria-label","Pagina precedente");next.setAttribute("aria-label","Pagina successiva");canvas.setAttribute("aria-label","Pagina del documento PDF");status.setAttribute("role","status");status.setAttribute("aria-live","polite");open.target="_blank";open.rel="noopener";
 bar.append(prev,num,total,go,next);links.append(open,download);root.append(title,label,name,bar,status,canvas,links,make("p","Consultazione di sola lettura. Per stampare, aprire il PDF nel browser o esportarlo.","hint"));slot.replaceChildren(root);
 function refresh(){prev.disabled=pending||page<=1||!count;next.disabled=pending||page>=count||!count;go.disabled=pending||!count;num.disabled=pending||!count;select.disabled=pending;num.value=String(page);num.max=String(count||1);total.textContent="/ "+(count||"—");open.hidden=!url;download.hidden=!url;}
 function dropPDF(){if(renderTask){try{renderTask.cancel();}catch{}renderTask=null;}if(task){let old=task;task=null;Promise.resolve(old.destroy()).catch(()=>{});}doc=null;if(url){URL.revokeObjectURL(url);url=null;}canvas.width=1;canvas.height=1;count=0;page=1;}
 async function draw(n){
  if(closed||!doc)return false;
  const target=Number(n);if(!Number.isInteger(target)||target<1||target>count)throw Error("Inserire una pagina da 1 a "+count+".");
  const p=await doc.getPage(target);if(closed)return false;
  const viewport=p.getViewport({scale:1.5}),temp=document.createElement("canvas");temp.width=Math.ceil(viewport.width);temp.height=Math.ceil(viewport.height);
  renderTask=p.render({canvasContext:temp.getContext("2d"),viewport});await renderTask.promise;renderTask=null;if(closed)return false;
  canvas.width=temp.width;canvas.height=temp.height;canvas.getContext("2d").drawImage(temp,0,0);temp.width=1;temp.height=1;page=target;status.textContent="Pagina "+page+" di "+count;return true;
 }
 async function load(item){
  if(closed||pending)return false;pending=true;refresh();status.textContent="Caricamento documento…";
  try{
   const data=await item.load();if(closed)return false;if(!data?.blob)throw Error("Documento non disponibile.");
   dropPDF();current=item.id;select.value=current;name.textContent=data.name||item.label;
   url=URL.createObjectURL(data.blob);open.href=url;download.href=url;download.download=data.name||"DVR.pdf";
   const lib=await opts.pdfjs;if(closed)return false;
   const bytes=new Uint8Array(await data.blob.arrayBuffer());if(closed)return false;
   task=lib.getDocument({data:bytes,isEvalSupported:false,useSystemFonts:true,disableFontFace:false});doc=await task.promise;if(closed)return false;
   count=doc.numPages;if(!Number.isInteger(count)||count<1)throw Error("PDF senza pagine.");
   await draw(1);return !closed;
  }catch(e){if(!closed){status.textContent="Anteprima non disponibile: "+(e?.message||String(e))+(url?" — puoi aprire o esportare il PDF.":"");if(current)select.value=current;}return false;}
  finally{pending=false;if(!closed)refresh();}
 }
 async function navigate(n){if(closed||pending||!doc)return false;pending=true;refresh();try{return await draw(n);}catch(e){if(!closed)status.textContent=e?.message||String(e);return false;}finally{pending=false;if(!closed)refresh();}}
 prev.onclick=()=>navigate(page-1);next.onclick=()=>navigate(page+1);go.onclick=()=>navigate(num.value);num.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();navigate(num.value);}};
 select.onchange=()=>{const item=sources.find(x=>x.id===select.value);if(item)load(item);};
 function dispose(){if(closed)return;closed=true;dropPDF();slot.replaceChildren();}
 refresh();
 const first=sources.find(x=>x.id===opts.initialId)||sources[0];const ready=first?load(first):Promise.resolve(false);
 return {ready,navigate,selectDocument:id=>{const item=sources.find(x=>x.id===id);return item?load(item):Promise.resolve(false);},dispose,state:()=>({page,count,current,pending,closed})};
}
return {mount};
})();