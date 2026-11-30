(function(){'use strict';
const root=document.getElementById('ite-documents303'),d=window.ITEDocuments303,shared=window.ITEIntegrated299;if(!root||!d||!shared)return;
const el=(tag,text)=>{const x=document.createElement(tag);if(text)x.textContent=text;return x;};
const note=el('p','Solo file fittizi TEST. PDF Di.Co./Di.Ri., JPEG e PNG restano in questo browser. Massimo 1 MiB per file, 2 MiB complessivi. Il backup JSON comprende i file. Le revisioni conservano gli originali e occupano spazio nel backup. Nessuna emissione o verifica legale della dichiarazione.');root.append(note);
const status=el('p');status.id='documents303-status';status.setAttribute('role','status');
const form=el('form');form.id='documents303-form';const field=(label,node,id)=>{node.id=id;const l=el('label',label+' ');l.htmlFor=id;l.append(node);form.append(l);return node;};
function options(select,rows){const value=select.value;select.replaceChildren();for(const [id,label] of rows){const o=el('option',label);o.value=id;select.append(o);}if(rows.some(r=>r[0]===value))select.value=value;}
const archive=field('Collega a',el('select'),'documents303-archive');options(archive,d.targets.map(x=>[x,x]));
const target=field('Anagrafica o intervento',el('select'),'documents303-target');target.required=true;
const report=field('Rapporto (facoltativo)',el('select'),'documents303-report');
const kind=field('Categoria',el('select'),'documents303-kind');options(kind,[['DICO','Di.Co.'],['DIRI','Di.Ri.'],['FOTO','Fotografia'],['ALLEGATO','Allegato']]);
const file=field('File fittizio',el('input'),'documents303-file');file.type='file';file.accept='.pdf,.jpg,.jpeg,.png';file.required=true;
const synthetic=field('Confermo che il file contiene solo dati fittizi',el('input'),'documents303-test');synthetic.type='checkbox';synthetic.required=true;
let editingId=null;const reason=field('Motivazione della nuova revisione',el('input'),'documents304-reason');reason.maxLength=500;reason.closest('label').style.display='none';const cancel=el('button','Annulla revisione');cancel.type='button';cancel.hidden=true;form.append(cancel);
const submit=el('button','Salva allegato TEST');submit.type='submit';form.append(submit);root.append(form,status);
const filter=el('select');filter.id='documents303-dossier';const label=el('label','Fascicolo intervento (include documenti degli antenati) ');label.append(filter);root.append(label);const list=el('div');list.id='documents303-list';root.append(list);
const query=el('input');query.id='documents304-query';query.type='search';query.placeholder='Nome file, collegamento o motivazione';const qlabel=el('label','Cerca documenti ');qlabel.append(query);root.insertBefore(qlabel,list);
const category=el('select');category.id='documents304-category';options(category,[['','Tutte le categorie'],['DICO','Di.Co.'],['DIRI','Di.Ri.'],['FOTO','Fotografia'],['ALLEGATO','Allegato']]);const clabel=el('label','Categoria nel fascicolo ');clabel.append(category);root.insertBefore(clabel,list);
const showHistory=el('input');showHistory.id='documents304-history';showHistory.type='checkbox';const hlabel=el('label','Mostra anche le versioni precedenti ');hlabel.append(showHistory);root.insertBefore(hlabel,list);
const usage=el('p');usage.id='documents304-usage';root.insertBefore(usage,list);
const exportHistory=el('input');exportHistory.type='checkbox';exportHistory.id='documents305-export-history';const exportLabel=el('label','Includi tutte le revisioni nello ZIP ');exportLabel.append(exportHistory);root.insertBefore(exportLabel,list);
const exportNote=el('p','Lo ZIP comprende l’intero fascicolo selezionato, inclusi i documenti degli antenati e i rapporti. Ricerca e categoria filtrano solo l’elenco. Per il ripristino usare il backup JSON.');root.insertBefore(exportNote,list);
const exportZip=el('button','Esporta fascicolo ZIP TEST');exportZip.type='button';exportZip.id='documents305-export';root.insertBefore(exportZip,list);let exporting=false;
exportZip.onclick=async()=>{if(exporting)return;exporting=true;exportZip.disabled=true;let url;try{const source=shared.get(),interventoId=filter.value;if(!interventoId)throw Error('Selezionare un fascicolo intervento');if(!window.ITEDossier305)throw Error('Modulo ZIP non disponibile');status.textContent='Preparazione fascicolo TEST…';const result=await window.ITEDossier305.build(source,interventoId,{storico:exportHistory.checked});url=URL.createObjectURL(new Blob([result.bytes],{type:'application/zip'}));const a=el('a');a.href=url;a.download=result.filename;a.click();status.textContent='Fascicolo '+interventoId+' esportato: '+result.manifest.numeroAllegati+' allegati, revisione archivio '+result.manifest.revisioneArchivio;}catch(e){status.textContent='Esportazione non eseguita: '+e.message;}finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),2000);exporting=false;exportZip.disabled=!filter.value;}};
const preview=el('div');preview.id='documents304-preview';preview.hidden=true;const image=el('img');image.style.maxWidth='100%';image.style.maxHeight='420px';const closePreview=el('button','Chiudi anteprima');closePreview.type='button';preview.append(image,closePreview);root.append(preview);let previewUrl=null;
function clearPreview(){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;image.removeAttribute('src');preview.hidden=true;}
closePreview.onclick=clearPreview;window.addEventListener('pagehide',clearPreview);
function stopEditing(){editingId=null;reason.value='';reason.required=false;reason.closest('label').style.display='none';cancel.hidden=true;for(const x of [archive,target,kind])x.disabled=false;reports();file.value='';synthetic.checked=false;}
cancel.onclick=()=>{stopEditing();status.textContent='Revisione annullata; originale conservato';};
function beginRevision(item){editingId=item.id;archive.value=item.archivio;targets();target.value=item.riferimentoId;reports();report.value=item.rapportoId||'';kind.value=item.tipo;for(const x of [archive,target,report,kind])x.disabled=true;reason.closest('label').style.display='block';reason.required=true;reason.value='';cancel.hidden=false;file.value='';synthetic.checked=false;status.textContent='Nuova revisione di '+item.nome+'. L’originale sarà conservato.';reason.focus();}
function reports(){const db=shared.get();report.disabled=archive.value!=='interventi';options(report,[['','Nessun rapporto'],...db.rapporti.filter(r=>archive.value==='interventi'&&r.interventoId===target.value).map(r=>[r.id,r.operatore+' — '+r.id])]);}
function targets(){const db=shared.get();options(target,db.workflow[archive.value].map(x=>[x.id,[x.nome,x.descrizione,x.indirizzo,x.modello,x.id].filter(Boolean).join(' — ')]));reports();}
function download(item){const url=URL.createObjectURL(new Blob([d.bytes(item)],{type:item.mime})),a=el('a');a.href=url;a.download=item.nome;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function draw(){
 const db=shared.get();clearPreview();options(filter,[['','Tutti gli allegati'],...db.workflow.interventi.map(i=>[i.id,i.descrizione||i.nome||i.id])]);list.replaceChildren();exportZip.disabled=exporting||!filter.value;
 const rows=d.search(db,{interventoId:filter.value,query:query.value,tipo:category.value,storico:showHistory.checked});const all=db.allegati303||[],superseded=new Set(all.map(x=>x.precedenteId));
 usage.textContent=rows.length+' risultati · '+(all.reduce((n,x)=>n+x.bytes,0)/1024).toLocaleString('it-IT',{maximumFractionDigits:1})+' KiB / 2 MiB occupati (incluse tutte le revisioni)';
 if(!rows.length)list.append(el('p','Nessun allegato corrispondente.'));
 for(const item of rows){
  const versions=d.history(db,item.id),current=!superseded.has(item.id),number=versions.findIndex(x=>x.id===item.id)+1;
  const row=el('p',item.tipo+' — '+item.nome+' — '+item.archivio+': '+item.riferimentoId+(item.rapportoId?' — rapporto '+item.rapportoId:'')+' — '+item.bytes+' byte — versione '+number+(current?' corrente':' precedente')+' '),get=el('button','Scarica');get.type='button';get.onclick=()=>download(item);row.append(get);
  if(item.motivazione)row.append(el('span','Motivazione: '+item.motivazione+' '));
  if(item.mime.startsWith('image/')){const view=el('button','Anteprima foto');view.type='button';view.onclick=()=>{clearPreview();previewUrl=URL.createObjectURL(new Blob([d.bytes(item)],{type:item.mime}));image.alt=item.nome;image.src=previewUrl;preview.hidden=false;};row.append(view);}
  if(current){const revise=el('button','Nuova revisione');revise.type='button';revise.onclick=()=>beginRevision(item);row.append(revise);}
  if(versions.length===1){const remove=el('button','Rimuovi');remove.type='button';remove.onclick=()=>{if(!confirm('Rimuovere questo allegato locale? Esportare prima un backup se necessario.'))return;try{const currentDb=shared.get();shared.commit(d.remove(currentDb,currentDb.revision,item.id),currentDb.revision);if(editingId===item.id)stopEditing();status.textContent='Allegato rimosso';}catch(e){status.textContent=e.message;}};row.append(remove);}
  if(versions.length>1){const details=el('details'),summary=el('summary','Storico ('+versions.length+' versioni)');details.append(summary);for(const v of versions){const line=el('div',v.nome+' — '+v.creato+(v.motivazione?' — '+v.motivazione:' — originale')+' '),getVersion=el('button','Scarica versione');getVersion.type='button';getVersion.onclick=()=>download(v);line.append(getVersion);details.append(line);}row.append(details);}
  list.append(row);
 }
}
query.oninput=draw;category.onchange=draw;showHistory.onchange=draw;
archive.onchange=targets;target.onchange=reports;filter.onchange=draw;
form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{if(!synthetic.checked)throw Error('Confermare dati fittizi');const f=file.files[0];if(!f||f.size>d.MAX_FILE)throw Error('Selezionare un file entro 1 MiB');const before=shared.get(),previousId=editingId,revisionReason=reason.value.trim(),meta={id:'doc_'+crypto.randomUUID().replace(/-/g,''),nome:f.name,mime:f.type,tipo:kind.value,archivio:archive.value,riferimentoId:target.value,rapportoId:previousId?before.allegati303.find(x=>x.id===previousId).rapportoId:(report.disabled?null:report.value)};const item=d.prepare(meta,new Uint8Array(await f.arrayBuffer()));shared.commit(previousId?d.revise(before,before.revision,previousId,item,revisionReason):d.add(before,before.revision,item),before.revision);stopEditing();status.textContent=previousId?'Revisione salvata; originale conservato':'Allegato TEST salvato e verificato';}catch(err){status.textContent='Operazione non eseguita: '+err.message;}finally{submit.disabled=false;}};
window.addEventListener('ite-integrated-change',()=>{if(editingId&&!(shared.get().allegati303||[]).some(x=>x.id===editingId))stopEditing();if(!editingId)targets();draw();});targets();draw();
})();
