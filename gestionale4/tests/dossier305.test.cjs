const test=require('node:test'),assert=require('node:assert/strict'),{createHash,webcrypto}=require('node:crypto');
const Zip=require('../../vendor/jszip.min.js'),api=require('../dossier305'),d=require('../documents303'),o=require('../operations297'),ws=require('../workspace298');
const bytes=id=>new TextEncoder().encode('%PDF-1.4\n% TEST '+id+'\n%%EOF');
function item(id,archivio='interventi',riferimentoId='i_test'){return d.prepare({id,nome:'stesso-nome-TEST.pdf',mime:'application/pdf',tipo:'DICO',archivio,riferimentoId},bytes(id));}
function seed(){let db=o.arrive(o.init(ws.demo().workflow),0,'r','i_test','TEST','2026-11-30T09:00:00Z');db=d.add(db,1,{...item('original'),rapportoId:'r'});db=d.revise(db,2,'original',{...item('current'),rapportoId:'r'},'Correzione TEST');db=d.add(db,3,item('ancestor','clienti','c_test'));db.workflow.interventi.push({id:'sibling',apparecchiaturaId:'a_test'});db=d.add(db,4,item('sibling-doc','interventi','sibling'));db.rapporti.push({id:'sibling-r',interventoId:'sibling',operatore:'ALTRO TEST',stato:'arrivato',arrivo:'2026-11-30T09:00:00Z'});return db;}
test('305 package contains actual current files, ancestor hierarchy and only selected reports',async()=>{
 const db=seed(),before=o.exportTest(db),result=await api.build(db,'i_test',{creato:'2026-11-30T12:00:00Z'}),zip=await Zip.loadAsync(result.bytes,{checkCRC32:true});
 assert.equal(result.manifest.numeroAllegati,2);assert.equal(result.manifest.storicoIncluso,false);assert.equal(result.manifest.revisioneArchivio,5);
 assert.equal(zip.file('allegati/00001-original.pdf'),null);assert.equal(zip.file('allegati/00004-sibling-doc.pdf'),null);
 assert.deepEqual(await zip.file('allegati/00001-current.pdf').async('uint8array'),bytes('current'));
 const context=JSON.parse(await zip.file('intervento-TEST.json').async('string'));assert.equal(context.fascicolo.cliente.id,'c_test');assert.equal(context.rapporti.length,1);assert.equal(context.rapporti[0].id,'r');
 for(const f of result.manifest.files){const raw=await zip.file(f.percorso).async('uint8array');assert.equal(raw.length,f.bytes);assert.equal(createHash('sha256').update(raw).digest('hex'),f.sha256);}
 assert.deepEqual(JSON.parse(await zip.file('indice-TEST.json').async('string')),result.manifest);assert.equal(o.exportTest(db),before);
});
test('305 full history has distinct paths for identical filenames and original bytes',async()=>{
 const result=await api.build(seed(),'i_test',{storico:true}),zip=await Zip.loadAsync(result.bytes,{checkCRC32:true});
 assert.equal(result.manifest.numeroAllegati,3);assert.deepEqual(await zip.file('allegati/00001-original.pdf').async('uint8array'),bytes('original'));
 const files=result.manifest.files.filter(f=>f.id);assert.equal(new Set(files.map(x=>x.percorso)).size,3);assert.ok(files.every(f=>f.nomeOriginale==='stesso-nome-TEST.pdf'));assert.equal(files.find(f=>f.id==='original').corrente,false);assert.equal(files.find(f=>f.id==='current').versione,2);
});
test('305 empty dossier exports a valid index and context, with no files from siblings',async()=>{
 const db=seed();db.workflow.clienti.push({id:'other_client',nome:'TEST'});db.workflow.sedi.push({id:'other_site',clienteId:'other_client'});db.workflow.impianti.push({id:'other_plant',sedeId:'other_site'});db.workflow.apparecchiature.push({id:'other_device',impiantoId:'other_plant'});db.workflow.interventi.push({id:'other_job',apparecchiaturaId:'other_device'});
 const result=await api.build(db,'other_job'),zip=await Zip.loadAsync(result.bytes);assert.equal(result.manifest.numeroAllegati,0);assert.equal(zip.file(/^allegati\//).length,0);assert.equal(JSON.parse(await zip.file('intervento-TEST.json').async('string')).rapporti.length,0);
});
test('305 validates production flags, corrupt files, traversal names and unknown interventions',async()=>{
 for(const change of [db=>db.testOnly=false,db=>db.allegati303[0].crc32='bad',db=>db.allegati303[0].nome='../unsafe.pdf']){const db=seed();change(db);await assert.rejects(api.build(db,'i_test'));}
 await assert.rejects(api.build(seed(),'missing'));await assert.rejects(api.build(seed(),'i_test',{storico:'yes'}));
});
test('305 async export captures one immutable revision while caller state changes',async()=>{
 const db=seed();let release;const gate=new Promise(r=>release=r);let first=true;const subtle={digest:async(...args)=>{if(first){first=false;await gate;}return webcrypto.subtle.digest(...args);}};
 const pending=api.build(db,'i_test',{}, {JSZip:Zip,subtle});db.revision=999;db.allegati303[1].nome='changed-TEST.pdf';db.workflow.clienti[0].nome='changed TEST';release();
 const result=await pending,zip=await Zip.loadAsync(result.bytes);assert.equal(result.manifest.revisioneArchivio,5);assert.equal(result.manifest.files.find(f=>f.id==='current').nomeOriginale,'stesso-nome-TEST.pdf');assert.equal(JSON.parse(await zip.file('intervento-TEST.json').async('string')).fascicolo.cliente.nome,'Cliente TEST');
});
test('305 dependency/digest failures do not mutate source or return a partial package',async()=>{
 const db=seed(),before=o.exportTest(db);await assert.rejects(api.build(db,'i_test',{}, {JSZip:()=>{},subtle:{digest:async()=>{throw Error('HASH TEST');}}}));
 await assert.rejects(api.build(db,'i_test',{}, {JSZip:Zip,subtle:{digest:async()=>{throw Error('HASH TEST');}}}),/HASH TEST/);assert.equal(o.exportTest(db),before);
});

test('305 portable archive paths disambiguate case-only IDs and Windows reserved names',async()=>{let db=o.init(ws.demo().workflow);for(const id of ['CON','con','NUL'])db=d.add(db,db.revision,item(id));const result=await api.build(db,'i_test'),zip=await Zip.loadAsync(result.bytes);const files=result.manifest.files.filter(f=>f.id);assert.equal(new Set(files.map(x=>x.percorso.toLowerCase())).size,3);for(const f of files){assert.match(f.percorso,/^allegati\/\d{5}-[A-Za-z0-9_-]+\.pdf$/);assert.deepEqual(await zip.file(f.percorso).async('uint8array'),bytes(f.id));}});
