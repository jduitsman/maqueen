import {launch,sleep,tools,mc,finder,build,studio} from './lib.mjs';
import fs from 'fs';
const FAST=process.argv.includes('--fast');
const ALLEEN_MC=process.argv.includes('--mc');
const PORT=FAST?9491:9490;
fs.rmSync(`/tmp/rec/prof${PORT}`,{recursive:true,force:true});
const b=await launch(PORT,1600,900,'nl',1); const t=tools(b); const m=mc(b,t); const f=finder(b); const B=build(b,t,m,f);
const S=studio(b,t,{fast:FAST,dir:'/tmp/rec/les3'});
const shot=async n=>{ if(FAST) await t.shot(`/tmp/rec/les3/chk-${n}.png`) };
const norm=s=>s.replace(/\s+/g,'');
const shadows=async()=>(await B.wsBlocks()).filter(o=>norm(o.t)=='""').sort((a,b)=>a.y-b.y||a.x-b.x);
const boolVelden=async()=>[...(await B.fields('waar')),...(await B.fields('onwaar'))].sort((a,b)=>a.y-b.y);
const plus=async()=>(await B.images()).sort((a,b)=>b.y-a.y)[0];
const tbox=()=>f.el(`document.querySelector('.blocklyToolbox, .blocklyToolboxDiv')`);
async function catKlik(n){ const c=await m.catPos(n); await t.click(c[0],c[1]); await sleep(1200); return c }

await b.send('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('/tmp/rec/nepcam.js','utf8')+'\n'+fs.readFileSync('/tmp/rec/nepserieel.js','utf8')});
await b.send('Page.navigate',{url:'about:blank'}); await sleep(500);
S.start();

await S.card('Les 3','Laat je AI pijlen tonen',['De laptop praat met een micro:bit','Je ziet wat je AI bij elke kaart doorgeeft']);
await S.seg('Les 3. Laat je AI pijlen tonen. Je AI draait op de laptop. Bij elke kaart kiest de AI een woord: vooruit, links, rechts of stop. De laptop stuurt dat woord door de USB-kabel naar de micro:bit.');
await S.seg('In deze les laat je de micro:bit het woord omzetten in een pijl. De robot en de radio heb je nog niet nodig. Zo zie je meteen of je AI de goede kaart herkent.');
await S.card('Dit heb je nodig','Een losse micro:bit',['Een losse micro:bit: niet die van de robot','USB-kabel, laptop en je kaarten','De link van je model']);
await S.seg('Je hebt een losse micro:bit nodig. Dus niet die van de robot. En verder de USB-kabel, je laptop, je kaarten en de link van je model.');

// ---------- stap 1 ----------
await S.card('Stap 1','Programmeer de pijlen',['Steek de USB-kabel in de losse micro:bit','Maak in MakeCode een nieuw project: pijlen']);
const nav=b.send('Page.navigate',{url:'https://makecode.microbit.org/?lang=nl'});
await S.seg('Stap 1. Programmeer de pijlen. Steek de USB-kabel in de losse micro:bit. Ga naar makecode punt microbit punt org.',async()=>{await nav; await f.el(`document.querySelector('.newprojectcard')`,40000); await sleep(6000)});
await S.cardOff(); await t.ensure(); await S.pause(1);
let p=await f.el(`document.querySelector('.newprojectcard')`);
await S.seg('Klik op Nieuw project.',async()=>{await t.move(p.cx,p.cy,900); await S.pause(.8); await t.click(p.cx,p.cy,200)});
p=await f.el(`document.getElementById('projectNameInput')`,6000).catch(()=>null);
if(!p){ const q=await f.el(`document.querySelector('.newprojectcard')`); await t.click(q.cx,q.cy); p=await f.el(`document.getElementById('projectNameInput')`); }
await S.seg('Noem het project pijlen en klik op Aanmaken. De Maqueen-blokken heb je nu niet nodig.',async()=>{await t.click(p.cx,p.cy); await t.type('pijlen',FAST?10:170); const a=await f.el(f.byText('button','/^Aanmaken$/')); await t.click(a.cx,a.cy); for(let k=0;k<3;k++){ await sleep(2500); if(!(await b.ev(`!!document.getElementById('projectNameInput')`))) break; await t.click(a.cx,a.cy,200); }});
await f.el(f.byText('.blocklyTreeRow','/Basis/'),40000); await sleep(2500);
let bub=await f.el(`document.querySelector('.teaching-bubble-close')`,8000).catch(()=>null);
if(bub){ await t.click(bub.cx,bub.cy,600); await sleep(500) }
await shot('editor');

// variabele
await S.seg('Eerst maak je een variabele. Een variabele is een bakje waar je een woord in bewaart. Klik op Variabelen.',async()=>{const c=await m.catPos('Variabelen'); await t.move(c[0],c[1],900); await S.pause(3.5); await t.click(c[0],c[1],200); await sleep(1200)});
const MV=`[...document.querySelectorAll('.blocklyFlyout .blocklyFlyoutButton')].find(e=>/Maak een variabele/.test(e.textContent)&&e.getBoundingClientRect().width>0)`;
p=await f.el(MV,5000).catch(()=>null); if(!p){ await catKlik('Variabelen'); p=await f.el(MV,5000); }
await S.seg('Klik op Maak een variabele.',async()=>{await t.click(p.cx,p.cy,800); await sleep(1200)});
p=await f.el(`[...document.querySelectorAll('input')].find(i=>{const r=i.getBoundingClientRect();return r.width>300&&r.y>380&&r.y<480})`);
await S.seg('Noem hem woord. Klik op Ok.',async()=>{await t.click(p.cx,p.cy); await t.type('woord',FAST?10:170); await S.pause(.5); const o=await f.el(f.byText('button','/^Ok$/')); await t.click(o.cx,o.cy); await sleep(1500)});

// bij opstarten: smiley
await S.seg('Nu het programma. Sleep uit Basis het blok toon pictogram in bij opstarten.',async()=>{const o=await B.wsBlock(/^bijopstarten/); await B.dragFromFly('Basis',/^toonpictogram/,o.x+16,o.y+46)});
await S.seg('Klik op het plaatje en kies de smiley. Dan weet je straks dat het programma draait.',async()=>{const tp=await B.wsBlock(/^toonpictogram/); await t.click(tp.x+tp.w-40,tp.y+28); await sleep(900); const h=await f.el(`document.querySelector('.blocklyDropDownDiv [data-value="IconNames.Happy"]')`); await t.move(h.cx,h.cy,900); await S.pause(.8); await t.click(h.cx,h.cy,200)});
// de hele tijd opzij zodat er ruimte is
await S.seg('Sleep het blok de hele tijd een stukje naar rechts. Dan heb je meer ruimte.',async()=>{const h=await B.wsBlock(/^deheletijd/); await t.drag(h.x+18,h.y+14,h.x+18+110,h.y+14+0,900)});
await S.seg('Sleep uit Variabelen het blok stel woord in op 0 in de hele tijd.',async()=>{const h=await B.wsBlock(/^deheletijd/); await B.dragFromFly('Variabelen',/stelwoordinop/,h.x+16,h.y+46)});
await S.seg('Klik in de blokkenlijst op Geavanceerd en dan op Serieel.',async()=>{await catKlik('Geavanceerd'); await S.pause(.8); await m.cat('Serieel')});
await S.seg('Sleep het blok serieel lees regel op de nul.',async()=>{const z=await B.field('0',-1); await B.dragFromFly('Serieel',/^serieelleesregel$/,z.x-6,z.y-2,1300,true)});
await S.seg('Uit Logisch: sleep het blok als waar dan, anders, eronder.',async()=>{const s=await B.wsBlock(/^stel/,-1); await B.dragFromFly('Logisch',/^waaralsdananders$/,s.x,s.y+s.h)});
await S.seg('Klik twee keer op het plusje onderaan het blok. Er komt twee keer anders als bij.',async()=>{for(let k=0;k<2;k++){const im=await plus(); await t.click(im.cx,im.cy,k?500:900); await S.pause(.8); await sleep(600)}});
await shot('als');
// drie vergelijkingen
await S.seg('Nu de vergelijkingen. Sleep uit Logisch, onder Vergelijking, het blok met de twee tekstvakjes op het woord waar. Doe dat bij alle drie.',async()=>{
  for(let k=0;k<3;k++){ const w=(await boolVelden())[0]; await B.dragFromFly('Logisch',/^""""=$/,w.x-14,w.y-6,1300,true); await sleep(400) }
});
await shot('verg');
await S.seg('Sleep uit Variabelen het blokje woord in het eerste vakje van elke vergelijking.',async()=>{
  for(let k=0;k<3;k++){ const sh=await shadows(); const doel=sh[k]; await B.dragFromFly('Variabelen',/^woord$/,doel.x+8,doel.y+2,1300,true); await sleep(400) }
});
await shot('woord');
const woorden=['vooruit','links','rechts'];
await S.seg('Typ in het tweede vakje de woorden vooruit, links en rechts. Alleen kleine letters, net als je klassen in Teachable Machine.',async()=>{
  for(let k=0;k<3;k++){ const sh=await shadows(); const doel=sh[0]; let ok=false; for(let q=0;q<3&&!ok;q++){ await t.click(doel.x+doel.w/2,doel.y+doel.h/2,q?200:700); await sleep(500); ok=await b.ev(`!!document.querySelector('.blocklyHtmlInput')`) } await t.type(woorden[k],FAST?10:150); await t.key('Enter','Enter',13); await sleep(600) }
});
await shot('tekst');
// pijlen
const richting=['Noord','West','Oost'];
await S.seg('Sleep uit Basis onder elk woord het blok toon pijl. Kies Noord bij vooruit, West bij links en Oost bij rechts.',async()=>{
  for(let k=0;k<3;k++){
    const iff=await B.wsBlock(/^alsdan/); let ty;
    if(k==0) ty=iff.y+44; else { const l=(await B.fields('anders als')).sort((a,b)=>a.y-b.y)[k-1]; ty=l.y+36 }
    await B.dragFromFly('Basis',/toonpijl$/,iff.x+16,ty);
    if(richting[k]!=='Noord') await B.choose('Noord',-1,richting[k]);
  }
});
await S.seg('Sleep als laatste het blok wis scherm uit Basis in de opening onder anders.',async()=>{const iff=await B.wsBlock(/^alsdan/); const l=(await B.fields('anders')).sort((a,b)=>b.y-a.y)[0]; await B.dragFromFly('Basis',/^Wisscherm$/,iff.x+16,l.y+36)});
await S.seg('Klaar. Zo moet je programma eruitzien.',async()=>{await t.move(1350,700)}); await shot('prog');
await S.seg('Hoe werkt het? Serieel lees regel wacht tot er een woord door de USB-kabel binnenkomt. Dat woord bewaar je in woord. Daarna kijkt het programma stap voor stap. Is het vooruit? Dan een pijl omhoog. Is het links? Dan een pijl naar links. Is het niets van dat alles, bijvoorbeeld stop? Dan blijft het scherm leeg.');
p=await f.el(f.byText('button, .ui.button, a','/^Downloaden$/'));
await S.seg('Klik op Downloaden. Vraagt MakeCode om te verbinden? Doe het net als in les 1: Volgende, kies BBC micro:bit, Verbinden. Zie je daarna de smiley op de micro:bit? Dan staat het programma erop.',async()=>{await S.hl(p); await t.move(p.cx,p.cy,900)});
await S.hlOff();
if(ALLEEN_MC){ await S.stop(); console.log('mc klaar'); b.close(); process.exit(0); }

// ---------- stap 2: AI-afstandsbediening ----------
// eigen model lokaal aanbieden (geen upload): verzoeken naar de modelopslag van Teachable Machine beantwoorden we zelf
const MODELMAP='/tmp/rec/model';
{ const prev=b.hook.fn;
  b.hook.fn=async m=>{ if(m.method==='Fetch.requestPaused'){ const u=new URL(m.params.request.url); const naam=u.pathname.split('/').pop(); const pad=MODELMAP+'/'+naam;
      if(fs.existsSync(pad)){ const type=naam.endsWith('.json')?'application/json':'application/octet-stream';
        await b.send('Fetch.fulfillRequest',{requestId:m.params.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:type},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Cache-Control',value:'no-store'}],body:fs.readFileSync(pad).toString('base64')}); }
      else await b.send('Fetch.continueRequest',{requestId:m.params.requestId}); }
    else if(prev) prev(m) };
  await b.send('Fetch.enable',{patterns:[{urlPattern:'*storage.googleapis.com/tm-model/*'}]}); }
const cam=c=>b.ev(`window.__cam&&(window.__cam.card=${JSON.stringify(c)})`);
await S.card('Stap 2','Verbind je AI met de micro:bit',['Sluit het tabblad van MakeCode','Open de AI-afstandsbediening','Plak de link van je model']);
await S.seg('Stap 2. Verbind je AI met de micro:bit. Zit de USB-kabel nog in de micro:bit? Dan hoef je niets te doen. Sluit wel het tabblad van MakeCode. Anders kan de AI-afstandsbediening de micro:bit niet gebruiken.');
const nav2=b.send('Page.navigate',{url:'https://jduitsman.github.io/maqueen/'});
await S.seg('Open in Chrome of Edge de AI-afstandsbediening. Het adres staat in je boekje: jduitsman punt github punt io, schuine streep, maqueen.',async()=>{await nav2; await f.el(`document.getElementById('modelUrl')`,40000); await sleep(2500)});
await S.cardOff(); await t.ensure(); await cam('neutraal'); await shot('koppel0');
p=await f.el(`document.getElementById('modelUrl')`);
await S.seg('Dit is de AI-afstandsbediening. Plak bij stap 1 de link van je model. Dat is de link die je in les 2 hebt opgeschreven.',async()=>{await S.hl(p,6); await t.click(p.cx,p.cy,900); await S.pause(1); await S.hlOff(); await t.type('https://teachablemachine.withgoogle.com/models/Ab3dEfG7h/',FAST?5:45)});
p=await f.el(`document.getElementById('loadBtn')`);
await S.seg('Klik op Laad model. Vraagt de browser om de camera? Klik op Toestaan.',async()=>{await t.click(p.cx,p.cy,900); await f.el(`[...document.querySelectorAll('.status.ok, .status')].find(e=>/geladen/i.test(e.textContent))`,60000).catch(()=>null); await sleep(2500)});
await shot('koppel1');
p=await f.el(`document.getElementById('connectBtn')`);
await S.seg('Klik bij stap 2 op Verbind met micro:bit. Er komt een lijstje. Kies daarin de micro:bit en klik op Verbinden.',async()=>{await S.hl(p,6); await t.move(p.cx,p.cy,900); await S.pause(2.5); await S.hlOff(); await t.click(p.cx,p.cy,200); await sleep(2500)});
await b.ev(`window.__mb&&window.__mb.show()`);
await S.seg('Er staat nu Verbonden. In deze video zie je rechts wat er op de micro:bit staat. Bij jou kijk je naar de echte micro:bit.',async()=>{await t.move(1380,330,900)});
await shot('koppel2');
await S.seg('Houd de kaart vooruit voor de camera. Op de pagina staat groot het woord vooruit. Op de micro:bit zie je een pijl omhoog.',async()=>{await cam('vooruit')});
await S.seg('Nu de kaart links. De pijl wijst naar links.',async()=>{await cam('links'); await S.pause(2.5)});
await S.seg('De kaart rechts. De pijl wijst naar rechts.',async()=>{await cam('rechts'); await S.pause(2.5)});
await S.seg('En de kaart stop. Het scherm van de micro:bit is leeg.',async()=>{await cam('stop'); await S.pause(2.5)});
await shot('koppel3');
await S.seg('Haal de kaart weg. Je AI zegt neutraal en het scherm blijft leeg.',async()=>{await cam('neutraal'); await S.pause(2)});
await S.seg('Springen de pijlen heen en weer? Dan twijfelt je AI tussen twee kaarten. De pagina stuurt dan het woord twijfel en het scherm wordt leeg.');
await S.seg('Klopt een pijl niet? Kijk eerst naar de balken op de pagina. Klopt het woord niet, dan ligt het aan je AI. Klopt het woord wel, maar de pijl niet? Dan staat er in je programma een verkeerde richting.');
await b.ev(`window.__mb&&window.__mb.hide()`);
await S.card('Schrijf op','Vraag 6 in je boekje',['Houd elke kaart voor de camera','Schrijf op welk woord de AI geeft','Schrijf op welke pijl je op de micro:bit ziet']);
await S.seg('Vul de tabel in bij vraag 6 in je boekje. Houd elke kaart voor de camera. Schrijf op welk woord de AI geeft en welke pijl je op de micro:bit ziet.');
await S.card('Les 3','Klaar!',['Je micro:bit toont de goede pijl bij elke kaart','Je weet welk woord bij welke kaart hoort','Je kunt de radio gebruiken in les 4']);
await S.seg('Klaar met les 3? Je micro:bit toont nu de goede pijl bij elke kaart. In les 4 koppel je je AI aan de robot. Tot dan.');
await S.pause(1.5);

await S.stop();
console.log('segmenten',S.cues.length,'duur',S.now().toFixed(1),'frames',S.frames.length);
b.close(); process.exit(0);
