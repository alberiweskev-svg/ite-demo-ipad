const test=require('node:test'),assert=require('node:assert/strict'),api=require('../calendar309'),ws=require('../workspace298');
const seed=()=>ws.demo().workflow;
test('309 day/week/month models use Monday rows and correct leap-month boundaries',()=>{
 const state=seed();assert.equal(api.model(state,'2026-11-26','Giorno').days.length,1);const week=api.model(state,'2026-11-26','Settimana');assert.equal(week.days[0].day,'2026-11-23');assert.equal(week.days.at(-1).day,'2026-11-29');const month=api.model(state,'2024-02-15','Mese');assert.equal(month.days[0].day,'2024-01-29');assert.equal(month.days.at(-1).day,'2024-03-03');assert.equal(month.days.filter(d=>d.inMonth).length,29);
});
test('309 appointments are assigned to Europe/Rome days regardless of stored offsets',()=>{
 const state=seed();state.appuntamenti=[{id:'a',interventoId:'i_test',operatore:'TEST',inizio:'2026-11-25T23:15:00Z',fine:'2026-11-26T00:15:00Z'}];assert.equal(api.model(state,'2026-11-25').numeroAppuntamenti,0);assert.equal(api.model(state,'2026-11-26').numeroAppuntamenti,1);assert.equal(api.localDay('2026-11-25T23:15:00Z'),'2026-11-26');
});
test('309 cross-midnight visits appear on both days but exact midnight end does not add a day',()=>{
 const state=seed();state.appuntamenti=[{id:'a',interventoId:'i_test',operatore:'TEST',inizio:'2026-11-26T23:00:00+01:00',fine:'2026-11-27T01:00:00+01:00'}];let m=api.model(state,'2026-11-26','Settimana');assert.equal(m.numeroAppuntamenti,1);assert.equal(m.days.filter(d=>d.appointments.length).length,2);assert.equal(m.days.find(d=>d.day==='2026-11-27').appointments[0].prosegue,true);state.appuntamenti[0].fine='2026-11-27T00:00:00+01:00';m=api.model(state,'2026-11-26','Settimana');assert.equal(m.days.filter(d=>d.appointments.length).length,1);
});
test('309 spring and autumn DST changes keep visits on the correct Rome day',()=>{
 const state=seed();for(const [start,end,day]of [['2026-03-29T00:30:00Z','2026-03-29T02:30:00Z','2026-03-29'],['2026-10-25T00:30:00Z','2026-10-25T02:30:00Z','2026-10-25']]){state.appuntamenti=[{id:'a',interventoId:'i_test',operatore:'TEST',inizio:start,fine:end}];assert.equal(api.model(state,day).numeroAppuntamenti,1);assert.equal(api.model(state,api.shift(day,'Giorno',1)).numeroAppuntamenti,0);}
});
test('309 operator filtering is exact apart from case and colors are deterministic across views',()=>{
 const state=seed();const day=api.model(state,'2026-11-26','Giorno','tecnico test'),month=api.model(state,'2026-11-26','Mese');assert.equal(day.numeroAppuntamenti,1);assert.equal(api.model(state,'2026-11-26','Giorno','tecnico').numeroAppuntamenti,0);assert.equal(day.days[0].appointments[0].colore,month.days.find(d=>d.day==='2026-11-26').appointments[0].colore);assert.match(api.color('TEST'),/^#[a-f0-9]{6}$/);
});
test('309 navigation clamps month-end dates and crosses years without timezone arithmetic',()=>{
 assert.equal(api.shift('2026-01-31','Mese',1),'2026-02-28');assert.equal(api.shift('2024-01-31','Mese',1),'2024-02-29');assert.equal(api.shift('2026-12-31','Giorno',1),'2027-01-01');assert.equal(api.shift('2026-11-26','Settimana',-1),'2026-11-19');
});
test('309 chronological order uses actual instants and model changes never alter source archive',()=>{
 const state=seed();state.appuntamenti=[{id:'later',interventoId:'i_test',operatore:'TEST',inizio:'2026-11-26T09:00:00Z',fine:'2026-11-26T10:00:00Z'},{id:'earlier',interventoId:'i_test',operatore:'TEST',inizio:'2026-11-26T09:30:00+01:00',fine:'2026-11-26T09:45:00+01:00'}];const raw=JSON.stringify(state),model=api.model(state,'2026-11-26');assert.deepEqual(model.days[0].appointments.map(a=>a.id),['earlier','later']);model.days[0].appointments[0].operatore='Mutation';assert.equal(JSON.stringify(state),raw);
});
test('309 invalid normalized dates, modes and directions are rejected',()=>{
 for(const day of ['2026-02-30','bad','2026-2-2'])assert.throws(()=>api.model(seed(),day));assert.throws(()=>api.model(seed(),'2026-11-26','Anno'));assert.throws(()=>api.shift('2026-11-26','Mese',2));for(const field of ['inizio','fine']){const state=seed();state.appuntamenti[0][field]='2026-11-26T09:30:00';assert.throws(()=>api.model(state,'2026-11-26'),/fuso|Intervallo/);}assert.throws(()=>api.localDay('2026-11-26T09:00:00'),/fuso/);
});
