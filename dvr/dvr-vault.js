"use strict";
window.ITEVault=(()=>{
const enc=new TextEncoder(),dec=new TextDecoder();
function b64(a){let s=[];for(let i=0;i<a.length;i+=16384)s.push(String.fromCharCode(...a.subarray(i,i+16384)));return btoa(s.join(""))}
function bytes(s){let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
async function derive(pw,salt){let k=await crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function seal(name,v,key){if(v?.blob instanceof Blob)v={...v,blob64:b64(new Uint8Array(await v.blob.arrayBuffer())),blob:undefined};let iv=crypto.getRandomValues(new Uint8Array(12));let ct=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(name)},key,enc.encode(JSON.stringify(v)));return {iv:b64(iv),ct:b64(new Uint8Array(ct))}}
async function unseal(name,v,key){if(!v)return undefined;let raw=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(v.iv),additionalData:enc.encode(name)},key,bytes(v.ct));let x=JSON.parse(dec.decode(raw));if(x?.blob64){x.blob=new Blob([bytes(x.blob64)],{type:"application/pdf"});delete x.blob64;}return x}
async function digest(a){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function readPackage(f){if(!f||f.size>30000000)throw Error("Seleziona il fascicolo iniziale JSON (massimo 30 MB).");let p=JSON.parse(await f.text());if(p.format!=="ite-dvr-local-07"||p.issues?.length!==28||p.sections?.length!==17)throw Error("Fascicolo non compatibile");let docs={};for(let k of ["original","draft"]){let v=p[k],a=bytes(v.data);if(await digest(a)!==v.sha256)throw Error("Integrità PDF non verificata: "+k);let pdf=await PDFLib.PDFDocument.load(a);if(pdf.getPageCount()!==v.pages||v.pages!==(k==="original"?102:114))throw Error("Numero pagine non corrispondente");docs[k]={name:v.name,blob:new Blob([a],{type:"application/pdf"}),sha256:v.sha256}}return {p,docs}}
return {b64,bytes,derive,seal,unseal,digest,readPackage};
})();