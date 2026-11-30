const test=require('node:test'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const report=require('../report306'),zipApi=require('../dossier305'),Zip=require('../../vendor/jszip.min.js'),d=require('../documents303'),o=require('../operations297'),ws=require('../workspace298');
const photo=id=>d.prepare({id,nome:id+'-TEST.png',mime:'image/png',tipo:'FOTO',archivio:'interventi',riferimentoId:'i_test'},Uint8Array.from([137,80,78,71,13,10,26,10]));
function seed(){let db=o.arrive(o.init(ws.demo().workflow),0,'r','i_test','TECNICO TEST','2026-11-30T09:00:00Z');db=o.close(db,1,'r','2026-11-30T10:30:00Z','Lavoro iniziale TEST');db=o.reviseReport(db,2,'r','Lavoro aggiornato TEST','Precisazione TEST');db=d.add(db,3,photo('old'));db=d.revise(db,4,'old',photo('new'),'Foto aggiornata TEST');db.workflow.interventi.push({id:'sibling',apparecchiaturaId:'a_test'});db.rapporti.push({id:'foreign',interventoId:'sibling',operatore:'FOREIGN_TEST_ONLY',stato:'arrivato',arrivo:'2026-11-30T09:00:00Z'});return db;}
test('306 readable report contains hierarchy, current report and its revisions without foreign reports',()=>{
 const db=seed(),before=o.exportTest(db),result=report.render(db,'i_test',{creato:'2026-11-30T12:00:00Z'});
 for(const text of ['Cliente TEST','Caldaia TEST','Lavoro aggiornato TEST','Lavoro iniziale TEST','Precisazione TEST','90 min','Europe/Rome','new-TEST.png','Versione 2 corrente'])assert.ok(result.html.includes(text),text);
 assert.ok(!result.html.includes('FOREIGN_TEST_ONLY'));assert.ok(!result.html.includes('old-TEST.png'));assert.ok(result.html.includes('30/11/2026, 13:00'));assert.equal(result.numeroFoto,1);assert.equal(result.numeroAllegati,1);assert.equal(o.exportTest(db),before);
});
test('306 history and photograph options preserve the full index but control embedded images',()=>{
 const db=seed(),all=report.render(db,'i_test',{storico:true});assert.equal(all.numeroFoto,2);assert.ok(all.html.includes('Versione 1 precedente'));
 const noPhotos=report.render(db,'i_test',{fotografie:false});assert.equal(noPhotos.numeroFoto,0);assert.equal(noPhotos.numeroAllegati,1);assert.ok(noPhotos.html.includes('new-TEST.png'));assert.ok(!noPhotos.html.includes('data:image/'));assert.ok(noPhotos.html.includes('Fotografie escluse'));
});
test('306 escapes untrusted names, descriptions and motivations without active scripts or network references',()=>{
 const db=seed(),injection='</td><script src="https://evil.invalid/x"></script><img src=x onerror=alert(1)>';
 db.workflow.clienti[0].nome=injection;db.rapporti[0].descrizione=injection;db.rapporti[0].storicoRevisioni[0].motivo=injection;db.allegati303[1].motivazione=injection;
 const html=report.render(db,'i_test').html;assert.ok(html.includes('&lt;script'));assert.ok(!html.includes('<script'));assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('Content-Security-Policy'));assert.ok(html.includes('default-src &#39;none&#39;'));
});
test('306 empty and legacy dossiers remain printable and invalid sources are rejected',()=>{
 const empty=o.init(ws.demo().workflow),html=report.render(empty,'i_test').html;assert.ok(html.includes('Nessun rapporto collegato'));assert.ok(html.includes('Nessun allegato collegato'));assert.ok(html.includes('@page{size:A4'));
 assert.throws(()=>report.render(empty,'missing'));assert.throws(()=>report.render(empty,'i_test',{fotografie:'yes'}));assert.throws(()=>report.render({...empty,testOnly:false},'i_test'));
 const corrupt=seed();corrupt.allegati303[0].crc32='bad';assert.throws(()=>report.render(corrupt,'i_test'));
});
test('306 ZIP includes the standalone report and verifies its hash within one snapshot',async()=>{
 const db=seed(),result=await zipApi.build(db,'i_test',{creato:'2026-11-30T12:00:00Z',fotografie:false}),zip=await Zip.loadAsync(result.bytes,{checkCRC32:true});
 const bytes=await zip.file('scheda-TEST.html').async('uint8array'),entry=result.manifest.files.find(f=>f.percorso==='scheda-TEST.html');assert.equal(createHash('sha256').update(bytes).digest('hex'),entry.sha256);
 assert.equal(new TextDecoder().decode(bytes),report.render(db,'i_test',{creato:'2026-11-30T12:00:00Z',fotografie:false}).html);assert.equal(result.manifest.versioneApplicazione,'4.0.306');assert.equal(result.manifest.fotografieNellaScheda,false);assert.equal(result.manifest.numeroAllegati,1);
 // Excluding photos from the readable sheet never removes their original file from the ZIP.
 assert.ok(zip.file('allegati/00001-new.png'));
});
