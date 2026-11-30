/* Computed TEST calendar, Europe/Rome. No scheduling mutations. */
(function(root,factory){const common=typeof module==='object'&&module.exports,api=factory(common?require('./workflow296.js'):root.ITEWorkflow296);if(common)module.exports=api;else root.ITECalendar309=api;})(typeof globalThis!=='undefined'?globalThis:this,function(workflow){
'use strict';
const ensure=(value,message)=>{if(!value)throw Error(message);};
const modes=['Giorno','Settimana','Mese'],palette=['#dbeafe','#dcfce7','#fef3c7','#fce7f3','#ede9fe','#cffafe'];
const key=date=>{const value=date.toISOString().slice(0,10);ensure(/^\d{4}-\d\d-\d\d$/.test(value),'Data fuori intervallo');return value;};
function parse(day){ensure(typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day),'Giorno non valido');const date=new Date(day+'T12:00:00Z');ensure(Number.isFinite(+date)&&key(date)===day,'Giorno non valido');return date;}
function add(day,count){const date=parse(day);date.setUTCDate(date.getUTCDate()+count);return key(date);}
function aware(when){ensure(typeof when==='string'&&/(?:Z|[+-]\d{2}:\d{2})$/i.test(when),'Appuntamento con fuso orario esplicito richiesto');}
function localDay(when){aware(when);ensure(Number.isFinite(Date.parse(when)),'Orario non valido');const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(when));const part=type=>parts.find(p=>p.type===type).value;return part('year').padStart(4,'0')+'-'+part('month')+'-'+part('day');}
function color(operator){let hash=0;for(const c of String(operator))hash=(Math.imul(hash,31)+c.codePointAt(0))>>>0;return palette[hash%palette.length];}
function shift(day,mode,direction){ensure(modes.includes(mode)&&[-1,1].includes(direction),'Spostamento calendario non valido');const date=parse(day);if(mode!=='Mese')return add(day,direction*(mode==='Giorno'?1:7));const original=date.getUTCDate();date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+direction);const last=new Date(+date);last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0);date.setUTCDate(Math.min(original,last.getUTCDate()));return key(date);}
function model(state,day,mode='Giorno',operator=''){
 workflow.check(state);for(const appointment of state.appuntamenti){aware(appointment.inizio);aware(appointment.fine);}const date=parse(day);ensure(modes.includes(mode)&&typeof operator==='string','Filtro calendario non valido');let start=day,count=1;
 if(mode==='Settimana'){start=add(day,-((date.getUTCDay()+6)%7));count=7;}
 if(mode==='Mese'){const first=day.slice(0,8)+'01',firstDate=parse(first),last=new Date(+firstDate);last.setUTCMonth(last.getUTCMonth()+1);last.setUTCDate(0);const offset=(firstDate.getUTCDay()+6)%7;start=add(first,-offset);count=Math.ceil((offset+last.getUTCDate())/7)*7;}
 const filter=operator.trim().toLocaleLowerCase('it-IT'),appointments=workflow.timeline(state).filter(a=>!filter||a.operatore.toLocaleLowerCase('it-IT')===filter).sort((a,b)=>Date.parse(a.inizio)-Date.parse(b.inizio)||a.id.localeCompare(b.id));
 const spans=appointments.map(a=>({a,start:localDay(a.inizio),end:localDay(new Date(Date.parse(a.fine)-1).toISOString())}));
 const days=Array.from({length:count},(_,i)=>{const value=add(start,i);return {day:value,inMonth:value.slice(0,7)===day.slice(0,7),appointments:spans.filter(x=>x.start<=value&&x.end>=value).map(x=>({...x.a,colore:color(x.a.operatore),prosegue:x.start<value}))};});
 const visible=new Set(days.flatMap(d=>d.appointments.map(a=>a.id)));return {day,mode,days,numeroAppuntamenti:visible.size,operators:[...new Set(appointments.filter(a=>visible.has(a.id)).map(a=>a.operatore))].sort().map(nome=>({nome,colore:color(nome)}))};
}
return {model,shift,color,localDay};
});
