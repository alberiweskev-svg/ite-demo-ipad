"use strict";
window.ITEChecks=(()=>{
const defs={
S01:["Ragione sociale, attività e dati identificativi","Sede legale, sede operativa e uso dei locali","Recapiti e altri riferimenti aziendali"],
PERS:["Ingressi e cessazioni del personale","Mansioni, orari e inquadramenti","Formazione, DPI e idoneità eventualmente necessaria prima dell'assegnazione"],
S02:["Datore di lavoro, RSPP e medico competente","RLS/RLST e preposto: incarichi e applicabilità","Addetti antincendio e primo soccorso"],
S03:["Locali, accessi, planimetria e destinazioni d'uso","Scaffalature, depositi e accessi in quota","Documentazione e controlli degli impianti e dei locali"],
S04:["Veicoli in uso e dismissioni","Allestimenti, fissaggi e materiali trasportati","Manutenzione e presidi di sicurezza a bordo"],
S05:["Attrezzature acquistate, dismesse o modificate","Controlli, manutenzioni e istruzioni","Addestramento e condizioni di utilizzo"],
S06:["Prodotti, bombole, quantità e stoccaggio","Schede di sicurezza, compatibilità e ventilazione","Esposizioni, protezioni e addestramento"],
S07:["Tipi di cantiere, lavorazioni e accessi","Interferenze e coordinamento con altre imprese","Documenti e procedure applicabili al cantiere"],
S08:["Accesso in quota, protezioni e recupero","Attività elettriche, qualifiche e procedure","Controlli delle attrezzature e condizioni di lavoro"],
S09:["Impianti trattati, refrigeranti e procedure","Strumenti, prove e controlli di sicurezza","Abilitazioni e condizioni operative"],
S10:["Lavorazioni fotovoltaiche e rischio elettrico DC","Impianti idraulici, pressioni e prove","Movimentazione, attrezzature e misure operative"],
S11:["Rumore, vibrazioni, polveri ed esposizioni","Movimentazione, posture, microclima e ritmi","Rappresentatività delle valutazioni specialistiche e altri rischi"],
S12:["Impianti della sede e documenti disponibili","Depositi, carichi di incendio e condizioni antincendio","Presidi, manutenzioni e verifiche applicabili"],
S13:["Tipologie di DPI e assegnazioni individuali","Consegna, sostituzione e manutenzione","Addestramento e riscontri disponibili"],
S14:["Mansioni e protocollo sanitario applicabile","Visite e giudizi di idoneità pertinenti","Scadenze da verificare con il medico competente"],
S15:["Formazione per ruolo e mansione","Attestati, abilitazioni e aggiornamenti","Scadenze confermate e documentazione mancante"],
S16:["Addetti, presidi e vie di esodo","Procedure di emergenza presso sede e cantieri","Controlli, informazione e riscontri"],
S17:["Scadenze e nuove informazioni rilevanti","Infortuni significativi e variazioni da riesaminare","Segnalazioni aperte e programma di miglioramento"]
};
const allowed=["same","changed","verify"];
function normalize(id,answers){return (defs[id]||[]).map((_,i)=>allowed.includes(answers?.[i])?answers[i]:"");}
function aggregate(id,answers){let a=normalize(id,answers);if(!a.length||a.includes(""))throw Error("Rispondi a tutti i controlli del capitolo.");return a.includes("changed")?"changed":a.includes("verify")?"verify":"same";}
function complete(id,answers,chosen){let v=aggregate(id,answers);if(v!==chosen)throw Error("L'esito del capitolo non corrisponde ai singoli controlli.");return normalize(id,answers);}
function dateValid(s,today){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(Date.parse(s)).toISOString().slice(0,10)===s&&s<=today;}
function firstMissing(configs,answers){return configs.findIndex(c=>{let a=answers[c[0]];try{complete(c[0],a?.checks,a?.answer);return false;}catch{return true;}});}
return {defs,normalize,aggregate,complete,dateValid,firstMissing};
})();