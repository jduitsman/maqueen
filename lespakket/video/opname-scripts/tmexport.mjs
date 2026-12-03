import {launch,sleep,tools} from './lib.mjs';
import {tm} from './tmlib.mjs';
import fs from 'fs';
fs.rmSync('/tmp/rec/prof9475',{recursive:true,force:true}); fs.rmSync('/tmp/rec/dl',{recursive:true,force:true}); fs.mkdirSync('/tmp/rec/dl');
const b=await launch(9475,1600,900,'nl',1); const t=tools(b); const T=tm(b,t);
// download toestaan op browserniveau
const ver=await (await fetch('http://127.0.0.1:9475/json/version')).json();
const bw=new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r=>bw.onopen=r);
bw.send(JSON.stringify({id:1,method:'Browser.setDownloadBehavior',params:{behavior:'allow',downloadPath:'/tmp/rec/dl',eventsEnabled:true}}));
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('/tmp/rec/nepcam.js','utf8')});
await b.send('Page.navigate',{url:'https://teachablemachine.withgoogle.com/train/image'});
await sleep(10000);
const LAB="__deep('tm-editable-label').filter(e=>e.getBoundingClientRect().width>0)";
async function popupX(){ const h=(await T.rects("__txt('*',/^[123]\\. (Voorbeelden verzamelen|Je model trainen|Je model exporteren)$/)"))[0]; return h?{x:h.x+249,y:h.cy}:null }
async function sluit(){ const p=await popupX(); if(p){ await t.click(p.x,p.y,300); await sleep(700) } }
await sluit();
async function label(i){ await T.into(LAB,i); return await T.wait(LAB,i) }
async function opneemKnop(i){ const l=await label(i); return (await T.rects("__txt('button',/Ingedrukt houden/)")).filter(o=>o.y>l.y).sort((a,b)=>a.y-b.y)[0] }
async function webcamKnop(i){ const l=await label(i); return (await T.rects("__txt('button',/^Webcam$/)")).filter(o=>o.y>l.y).sort((a,b)=>a.y-b.y)[0] }
async function openWebcam(i){ for(let k=0;k<4;k++){ let ok=await opneemKnop(i); if(ok) return ok; const wk=await webcamKnop(i); if(wk) await t.click(wk.cx,wk.cy,300); for(let q=0;q<12;q++){ await sleep(500); ok=await opneemKnop(i); if(ok){ await sleep(1500); return await opneemKnop(i) } } } throw new Error('webcam') }
async function klasse(i,naam){ const l=await label(i); await t.click(l.x+l.w-12,l.cy,300); await sleep(500); await t.type(naam,20); await t.key('Enter','Enter',13); await sleep(500); await b.ev(`window.__cam.card=${JSON.stringify(naam)}`); const ok=await openWebcam(i); await T.hold(ok,2600) }
await klasse(0,'neutraal'); await klasse(1,'vooruit');
for(const n of ['links','rechts','stop']){ await T.into("__any('*',/^Een klasse toevoegen$/)",0); const a=await T.wait("__txt('*',/^Een klasse toevoegen$/)",0); await t.click(a.cx,a.cy,300); await sleep(900); await klasse((await T.rects(LAB)).length-1,n) }
await sluit();
const tr=await T.wait("__txt('button',/^Model trainen$/)",0); await t.click(tr.cx,tr.cy,300);
await T.wait("__txt('*',/^Model getraind$/)",0,600000); await sleep(2500); await sluit();
let e=(await T.rects("__txt('button, tm-button, div',/^Model exporteren$/)")).filter(o=>o.w<260).sort((a,b)=>a.y-b.y)[0]; await t.click(e.cx,e.cy,300); await sleep(2000);
let d=await T.wait("__txt('label',/^Downloaden$/)",0); await t.click(d.cx,d.cy,300); await sleep(1200); await t.shot('/tmp/rec/tm_dlmodal.png');
console.log((await T.rects("__txt('button',/ownload|model/i)")).map(o=>[o.t,Math.round(o.cx),Math.round(o.cy)]));
const btn=(await T.rects("__txt('button',/ownload/)")).filter(o=>o.cy>250&&o.cy<360)[0]; console.log('knop',btn);
if(btn){ await t.click(btn.cx,btn.cy,300); for(let k=0;k<40;k++){ await sleep(1000); const fl=fs.readdirSync('/tmp/rec/dl'); if(fl.length&&!fl.some(x=>x.endsWith('.crdownload'))) break } }
console.log('bestanden',fs.readdirSync('/tmp/rec/dl'));
b.close(); process.exit(0);
