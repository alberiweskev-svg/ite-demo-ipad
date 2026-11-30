const test=require('node:test'),assert=require('node:assert/strict'),api=require('../master308'),o=require('../operations297'),d=require('../documents303'),ws=require('../workspace298'),report=require('../report306');
function seed(){const db=o.init(ws.demo().workflow);return d.add(db,0,d.prepare({id:'doc',nome:'TEST.pdf',mime:'application/pdf',tipo:'DICO',archivio:'interventi',riferimentoId:'i_test'},new TextEncoder().encode('%PDF-1.4\n% TEST\n%%EOF')));}
test('308 descriptive edits across all five hierarchy levels preserve IDs, relationships and document bytes',()=>{
 let db=seed(),initial=structuredClone(db);for(const [type,id,patch]of [['clienti','c_test',{nome:'Nuovo cliente TEST'}],['sedi','s_test',{indirizzo:'Via Fittizia TEST'}],['impianti','p_test',{nome:'Nuovo impianto TEST'}],['apparecchiature','a_test',{marca:'Marca TEST',modello:'Modello TEST',matricola:'M-TEST'}],['interventi','i_test',{descrizione:'Nuovo lavoro TEST'}]])db=api.update(db,db.revision,type,id,patch);
 assert.deepEqual(db.allegati303,initial.allegati303);for(const type of ['clienti','sedi','impianti','apparecchiature','interventi'])assert.equal(db.workflow[type][0].id,initial.workflow[type][0].id);assert.equal(db.workflow.sedi[0].clienteId,'c_test');assert.equal(db.workflow.interventi[0].apparecchiaturaId,'a_test');assert.ok(report.render(db,'i_test').html.includes('Nuovo cliente TEST'));assert.equal(initial.workflow.clienti[0].nome,'Cliente TEST');
});
test('308 protected fields, unsupported archives, missing IDs, empty/long values and no-op edits are rejected atomically',()=>{
 const db=seed(),raw=o.exportTest(db);for(const [type,id,patch]of [['sedi','s_test',{clienteId:'c_test'}],['clienti','c_test',{id:'x'}],['fatture','x',{nome:'TEST'}],['clienti','missing',{nome:'TEST'}],['clienti','c_test',{}],['clienti','c_test',{nome:' '}],['clienti','c_test',{nome:'x'.repeat(2001)}],['clienti','c_test',{nome:'Cliente TEST'}]])assert.throws(()=>api.update(db,db.revision,type,id,patch));assert.equal(o.exportTest(db),raw);
});
test('308 revision conflicts preserve concurrent changes and original source',()=>{
 const db=seed(),next=api.update(db,db.revision,'clienti','c_test',{nome:'Aggiornato TEST'});assert.throws(()=>api.update(next,db.revision,'clienti','c_test',{nome:'Obsoleto TEST'}),/Conflitto/);assert.equal(next.workflow.clienti[0].nome,'Aggiornato TEST');assert.equal(db.workflow.clienti[0].nome,'Cliente TEST');
});
test('308 search is case insensitive, finds descriptive fields and returns independent copies',()=>{
 let db=api.update(seed(),1,'apparecchiature','a_test',{marca:'Marca Nuova TEST'});const rows=api.search(db,'apparecchiature','NUOVA');assert.equal(rows.length,1);rows[0].marca='Mutato';assert.equal(db.workflow.apparecchiature[0].marca,'Marca Nuova TEST');assert.equal(api.search(db,'apparecchiature','missing').length,0);assert.throws(()=>api.search(db,'fatture','TEST'));
});
test('308 audit keeps independent before/after snapshots with timestamp and survives complete backup',()=>{
 const next=api.update(seed(),1,'clienti','c_test',{nome:'  Cliente nuovo TEST  '}),change=next.audit.at(-1);assert.equal(change.prima.nome,'Cliente TEST');assert.equal(change.dopo.nome,'Cliente nuovo TEST');assert.ok(Number.isFinite(Date.parse(change.quando)));assert.deepEqual(o.importTest(o.exportTest(next)),next);next.workflow.clienti[0].nome='Mutation';assert.equal(change.dopo.nome,'Cliente nuovo TEST');
});
test('308 optional serial number can be cleared; invalid TEST archive is never accepted',()=>{
 let db=api.update(seed(),1,'apparecchiature','a_test',{matricola:'TEST-1'});db=api.update(db,2,'apparecchiature','a_test',{matricola:''});assert.equal(db.workflow.apparecchiature[0].matricola,'');assert.throws(()=>api.update({...db,testOnly:false},3,'clienti','c_test',{nome:'TEST'}));
});
