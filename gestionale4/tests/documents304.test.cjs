const test=require('node:test'),assert=require('node:assert/strict');
const d=require('../documents303'),o=require('../operations297'),ws=require('../workspace298');
const setup=()=>o.init(ws.demo().workflow);
const pdf=(id,content=id)=>d.prepare({id,nome:id+'-TEST.pdf',mime:'application/pdf',tipo:'DICO',archivio:'interventi',riferimentoId:'i_test'},new TextEncoder().encode('%PDF-1.4\n% TEST '+content+'\n%%EOF'));
const revised=()=>d.revise(d.add(setup(),0,pdf('first')),1,'first',pdf('second'),'Aggiornamento TEST');
test('304 revision preserves exact original and audit, both versions survive backup',()=>{
 const before=d.add(setup(),0,pdf('first')),next=d.revise(before,1,'first',pdf('second'),'Aggiornamento TEST');
 assert.deepEqual(next.allegati303[0],before.allegati303[0]);assert.equal(before.allegati303.length,1);
 assert.equal(next.audit.at(-1).azione,'revisione-allegato');assert.equal(next.audit.at(-1).precedenteId,'first');
 assert.deepEqual(o.importTest(o.exportTest(next)),next);assert.equal(d.search(next)[0].id,'second');
 assert.equal(d.search(next,{storico:true}).length,2);assert.deepEqual(d.history(next,'first').map(x=>x.id),['first','second']);
});
test('304 rejects stale revision, empty reason, changed category/links and duplicate ID atomically',()=>{
 const db=d.add(setup(),0,pdf('first'));const raw=o.exportTest(db);
 for(const [rev,old,item,reason] of [[0,'first',pdf('new'),'TEST'],[1,'first',pdf('new'),' '],[1,'missing',pdf('new'),'TEST'],[1,'first',pdf('first'),'TEST'],[1,'first',{...pdf('new'),tipo:'DIRI'},'TEST'],[1,'first',{...pdf('new'),riferimentoId:'missing'},'TEST'],[1,'first',pdf('new'),'x'.repeat(501)]])assert.throws(()=>d.revise(db,rev,old,item,reason));
 assert.equal(o.exportTest(db),raw);
});
test('304 revisions retain report ownership and cannot silently move to another report',()=>{
 let db=o.arrive(setup(),0,'r','i_test','TEST','2026-11-30T09:00:00Z');db=d.add(db,1,{...pdf('first'),rapportoId:'r'});
 assert.throws(()=>d.revise(db,2,'first',pdf('new'),'TEST'));
 const next=d.revise(db,2,'first',{...pdf('new'),rapportoId:'r'},'TEST');assert.equal(next.allegati303.at(-1).rapportoId,'r');
});
test('304 a chain cannot branch; deleting originals or latest versions cannot erase history',()=>{
 const db=revised();assert.throws(()=>d.revise(db,2,'first',pdf('third'),'TEST'));
 assert.throws(()=>d.remove(db,2,'first'));assert.throws(()=>d.remove(db,2,'second'));
 const next=d.revise(db,2,'second',pdf('third'),'Ulteriore TEST');assert.equal(d.history(next,'second').length,3);assert.equal(d.search(next)[0].id,'third');
});
test('304 imported orphan/cyclic/branching history and changed ownership are rejected',()=>{
 const db=revised();for(const edit of [n=>n.allegati303[1].precedenteId='absent',n=>n.allegati303[0].precedenteId='second',n=>n.allegati303[1].motivazione='',n=>n.allegati303[1].tipo='DIRI',n=>n.allegati303.push({...n.allegati303[1],id:'branch'})]){const n=structuredClone(db);edit(n);assert.throws(()=>o.importTest(JSON.stringify(n)));}
 const cycle=structuredClone(db);cycle.allegati303[0].precedenteId='second';cycle.allegati303[0].motivazione='TEST';assert.throws(()=>d.validate(cycle),/ciclico/);
});
test('304 search combines dossier, category, text and optional history without leaking siblings',()=>{
 let db=revised();db.workflow.interventi.push({id:'sibling',apparecchiaturaId:'a_test'});
 db=d.add(db,2,{...pdf('client'),archivio:'clienti',riferimentoId:'c_test',tipo:'ALLEGATO'});
 assert.deepEqual(d.search(db,{interventoId:'sibling'}).map(x=>x.id),['client']);
 assert.deepEqual(d.search(db,{interventoId:'i_test',query:'AGGIORNAMENTO',tipo:'DICO'}).map(x=>x.id),['second']);
 assert.equal(d.search(db,{query:'FIRST'}).length,0);assert.equal(d.search(db,{query:'FIRST',storico:true}).length,1);
 const result=d.search(db);result[0].nome='mutated';assert.notEqual(db.allegati303[1].nome,'mutated');
});
test('304 original bytes still count toward quota when a replacement is added',()=>{
 let db=setup();const bytes=new Uint8Array(d.MAX_FILE);bytes.set([37,80,68,70,45]);
 const big=id=>d.prepare({id,nome:id+'-TEST.pdf',mime:'application/pdf',tipo:'DICO',archivio:'interventi',riferimentoId:'i_test'},bytes);
 db=d.add(db,0,big('first'));db=d.revise(db,1,'first',big('second'),'TEST');
 assert.throws(()=>d.revise(db,2,'second',pdf('third'),'TEST'),/2 MiB/);assert.equal(db.allegati303.length,2);
});
