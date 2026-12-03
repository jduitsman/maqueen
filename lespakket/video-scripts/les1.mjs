import {launch,sleep,tools,mc,finder,build,studio} from './lib.mjs';
import fs from 'fs';
const FAST=process.argv.includes('--fast');
const PORT=FAST?9431:9430;
fs.rmSync(`/tmp/rec/prof${PORT}`,{recursive:true,force:true});
const b=await launch(PORT,1600,900,'nl',1.2); const t=tools(b); const m=mc(b,t); const f=finder(b); const B=build(b,t,m,f);
const S=studio(b,t,{fast:FAST,dir:'/tmp/rec/les1'});
const shot=async n=>{ if(FAST) await t.shot(`/tmp/rec/les1/chk-${n}.png`) };
const center=r=>[r.cx,r.cy];

// bouwt: stel <motor> <richting> 100 / pauzeer <ms> / stop beide motoren, in het laatste 'wanneer knop'-blok
async function motorProgramma({motor,richting,ms,stil=false}){
  const w=await B.wsBlock(/^wanneerknop/,-1);
  await B.dragFromFly('Maqueen Plus V2&V3',/stellinkermotorinoprichting/,w.x+16*z,w.y+46*z);
  if(motor!=='linker motor') await B.choose('linker motor',-1,motor);
  if(richting!=='vooruit') await B.choose('vooruit',-1,richting);
  let s=await B.wsBlock(/^stel/,-1);
  await B.dragFromFly('Basis',/pauzeer\(ms\)/,s.x,s.y+s.h);
  await B.setNumber('100',-1,ms);
  let p=await B.wsBlock(/^pauzeer/,-1);
  await B.dragFromFly('Maqueen Plus V2&V3',/^stoplinkermotor/,p.x,p.y+p.h);
  await B.choose('linker motor',-1,'beide motoren');
}
let z=1; // zoomfactor van het werkveld

await b.send('Page.navigate',{url:'about:blank'}); await sleep(500);
S.start();

// ---------- titel ----------
await S.card('Les 1','Leer je robot rijden',['Je programmeert de Maqueen in MakeCode','Je laat de robot rijden, stoppen en draaien']);
await S.seg('Les 1. Leer je robot rijden. In deze video programmeer je de Maqueen. Aan het eind rijdt je robot vooruit, achteruit en maakt hij een bocht.');

// ---------- stap 1 ----------
await S.card('Stap 1','Zet je robot klaar',['De micro:bit zit in de robot','De schakelaar staat op OFF','De USB-kabel zit in de micro:bit en in je laptop']);
await S.seg('Stap 1. Zet je robot klaar. Zit de micro:bit in de robot? De lampjes en de knoppen A en B wijzen naar voren.');
await S.seg('Zoek de schakelaar op de robot. Laat hem nog op OFF staan.');
await S.seg('Steek het kleine stekkertje van de USB-kabel in de micro:bit. Steek het andere eind in je laptop.');

// ---------- stap 2 ----------
await S.card('Stap 2','Open MakeCode',['Ga naar makecode.microbit.org','Gebruik Chrome of Edge']);
const nav=b.send('Page.navigate',{url:'https://makecode.microbit.org/?lang=nl'});
await S.seg('Stap 2. Open MakeCode. Open Chrome of Edge en ga naar makecode punt microbit punt org.',async()=>{await nav; await f.el(`document.querySelector('.newprojectcard')`,40000); await sleep(6000)});
await S.cardOff(); await t.ensure(); await S.pause(1);
let p=await f.el(`document.querySelector('.newprojectcard')`);
await S.seg('Dit is de startpagina van MakeCode. Klik op Nieuw project.',async()=>{await t.move(p.cx,p.cy,900); await S.pause(1.2); await t.click(p.cx,p.cy,200)});
p=await f.el(`document.getElementById('projectNameInput')`,6000).catch(()=>null);
if(!p){ const q=await f.el(`document.querySelector('.newprojectcard')`); await t.click(q.cx,q.cy); p=await f.el(`document.getElementById('projectNameInput')`); }
await S.seg('MakeCode vraagt om een naam. Typ robot, streepje, les 1.',async()=>{await t.click(p.cx,p.cy); await t.type('robot-les1',FAST?10:170)});
p=await f.el(f.byText('button','/^Aanmaken$/'));
await S.seg('Klik op Aanmaken.',async()=>{await t.click(p.cx,p.cy); for(let k=0;k<3;k++){ await sleep(2500); if(!(await b.ev(`!!document.getElementById('projectNameInput')`))) break; await t.click(p.cx,p.cy,200); }});
await f.el(f.byText('.blocklyTreeRow','/Basis/'),40000); await sleep(2500); await shot('editor');
let bub=await f.el(`document.querySelector('.teaching-bubble-close')`,8000).catch(()=>null);
if(bub) await S.seg('Zie je een blauw vakje met Welcome? Klik op het kruisje om het te sluiten.',async()=>{await t.move(bub.cx,bub.cy,900); await S.pause(1.5); await t.click(bub.cx,bub.cy,200)});
await S.seg('Dit is de editor. Hier maak je je programma. Je ziet vier plekken.');
let r=await f.el(`document.querySelector('#boardview, .simframe, #simulators')`);
await S.seg('Links staat een nep micro:bit. Daar zie je wat je programma doet.',async()=>{await S.hl({x:10,y:70,w:410,h:390}); await t.move(210,240)});
r=await f.el(`document.querySelector('.blocklyToolbox, .blocklyToolboxDiv')`);
await S.seg('In het midden staat de blokkenlijst. Hier haal je de blokken vandaan.',async()=>{await S.hl(r,2); await t.move(r.cx,r.y+200)});
await S.seg('Rechts is het werkveld. Hier bouw je je programma.',async()=>{await S.hl({x:r.x+r.w+6,y:70,w:1600-(r.x+r.w)-16,h:750}); await t.move(1150,420)});
p=await f.el(f.byText('button, .ui.button, a','/^Downloaden$/'));
await S.seg('Linksonder staat de knop Downloaden. Daarmee zet je straks het programma op de micro:bit.',async()=>{await S.hl(p); await t.move(p.cx,p.cy)});
await S.hlOff();

// ---------- stap 3 ----------
await S.card('Stap 3','Voeg de Maqueen-blokken toe',['MakeCode kent de robot nog niet','Je voegt de blokken van de Maqueen toe']);
await S.seg('Stap 3. Voeg de Maqueen-blokken toe. MakeCode kent de robot nog niet. Daarom voeg je de blokken van de Maqueen toe.');
await S.cardOff();
let u=await m.catPos('Uitbreidingen');
await S.seg('Klik in de blokkenlijst op Uitbreidingen.',async()=>{await t.move(u[0],u[1],900); await S.pause(1); await t.click(u[0],u[1],200)});
p=await f.el(`document.querySelector('input.common-input, input[placeholder*="zoeken"]')`);
await S.seg('Typ in het zoekvak het woord maqueen. Druk daarna op Enter.',async()=>{await t.click(p.cx,p.cy); await t.type('maqueen',FAST?10:200); await S.pause(.8); await t.key('Enter','Enter',13)});
p=await f.el(f.byText('.common-extension-card, .ui.card','/DFRobot_MaqueenPlus_v20/')); await sleep(1500);
p=await f.el(f.byText('.common-extension-card, .ui.card','/DFRobot_MaqueenPlus_v20/'));
await S.seg('Je ziet een paar plaatjes. Klik op het plaatje met de naam DFRobot MaqueenPlus v20. Dat is het tweede plaatje.',async()=>{await S.hl(p); await t.move(p.cx,p.y+p.h/3,900); await S.pause(3.5); await S.hlOff(); await t.click(p.cx,p.y+p.h/3,200)});
await S.seg('Even wachten. MakeCode haalt de blokken op.',async()=>{await f.el(f.byText('.blocklyTreeRow','/Maqueen Plus/'),60000); await sleep(2500)});
r=await f.el(f.byText('.blocklyTreeRow','/Maqueen Plus/'));
await S.seg('Kijk in de blokkenlijst. Er staat nu een groene groep bij: Maqueen Plus V2 en V3.',async()=>{await S.hl(r,2); await t.move(r.cx+60,r.cy)});
await S.hlOff(); await shot('ext');

// ---------- stap 4 ----------
await S.card('Stap 4','Je eerste programma: vooruit rijden',['Druk je op knop A?','Dan rijdt de robot 1 seconde vooruit']);
await S.seg('Stap 4. Je eerste programma. Als je op knop A drukt, rijdt de robot één seconde vooruit. Daarna stopt hij.');
await S.cardOff();
let dht=await B.wsBlock(/^deheletijd/); let tb=await f.el(`document.querySelector('.blocklyToolbox, .blocklyToolboxDiv')`);
await S.seg('Het blok de hele tijd heb je niet nodig. Sleep het terug naar de blokkenlijst. Dan is het weg. Dat kan met elk blok dat je verkeerd hebt gepakt.',async()=>{await t.drag(dht.x+18,dht.y+14,tb.cx,tb.y+300,1300)});
await S.seg('Klik op Invoer. Sleep het blok wanneer knop A wordt ingedrukt naar het werkveld.',async()=>{await B.dragFromFly('Invoer',/^wanneerknop/,720,300)});
await S.seg('Slepen doe je zo: klik op het blok, houd de muisknop ingedrukt, schuif het blok naar de goede plek en laat los.');
await S.seg('Klik op Maqueen Plus V2 en V3. Sleep het blok stel linker motor in het paarse blok.',async()=>{const w=await B.wsBlock(/^wanneerknop/,-1); await B.dragFromFly('Maqueen Plus V2&V3',/stellinkermotorinoprichting/,w.x+16,w.y+46)});
await S.seg('Klik in dat blok op linker motor en kies beide motoren.',async()=>{await B.choose('linker motor',-1,'beide motoren')});
r=await B.field('100',-1);
await S.seg('De snelheid staat op 100. Dat is goed.',async()=>{await S.hl(r,4); await t.move(r.cx,r.cy+30)});
await S.hlOff();
await S.seg('Klik op Basis. Sleep het blok pauzeer onder het groene blok. Let op: nog binnen het paarse blok.',async()=>{const s=await B.wsBlock(/^stel/,-1); await B.dragFromFly('Basis',/pauzeer\(ms\)/,s.x,s.y+s.h)});
await S.seg('Klik op het getal en typ 1000. Dat zijn 1000 milliseconden. Dat is één seconde.',async()=>{await B.setNumber('100',-1,1000)});
await S.seg('Klik weer op Maqueen Plus V2 en V3. Sleep het blok stop linker motor daar weer onder.',async()=>{const q=await B.wsBlock(/^pauzeer/,-1); await B.dragFromFly('Maqueen Plus V2&V3',/^stoplinkermotor/,q.x,q.y+q.h)});
await S.seg('Kies ook hier beide motoren.',async()=>{await B.choose('linker motor',-1,'beide motoren')});
await S.seg('Nu het startblok. Sleep uit Maqueen Plus het blok initialiseer de Maqueen Plus robot in het blok bij opstarten. Zonder dit blok doet de robot niets.',async()=>{const o=await B.wsBlock(/^bijopstarten/); await B.dragFromFly('Maqueen Plus V2&V3',/^initialiseer/,o.x+16,o.y+46)});
await S.seg('Sleep uit Basis het blok toon pictogram eronder.',async()=>{const i=await B.wsBlock(/^initialiseer/); await B.dragFromFly('Basis',/^toonpictogram/,i.x,i.y+i.h)});
await S.seg('Klik op het plaatje in het blok en kies de smiley. Dan zie je straks of het programma draait.',async()=>{const tp=await B.wsBlock(/^toonpictogram/); await t.click(tp.x+tp.w-40,tp.y+28); await sleep(900); const h=await f.el(`document.querySelector('.blocklyDropDownDiv [data-value="IconNames.Happy"]')`); await t.move(h.cx,h.cy,900); await S.pause(1); await t.click(h.cx,h.cy,200)});
await S.seg('Klaar. Zo ziet je eerste programma eruit.',async()=>{await t.move(1300,620)}); await shot('prog');

// ---------- stap 5 ----------
await S.card('Stap 5','Zet het programma op de robot',['Klik op Downloaden','Verbind de micro:bit','Test op de grond']);
await S.seg('Stap 5. Zet het programma op de robot.');
await S.cardOff();
p=await f.el(f.byText('button, .ui.button, a','/^Downloaden$/'));
await S.seg('Klik linksonder op Downloaden.',async()=>{await t.move(p.cx,p.cy,900); await S.pause(.8); await t.click(p.cx,p.cy,200)});
p=await f.el(f.byText('button','/^Volgende$/'));
await S.seg('De eerste keer helpt MakeCode je om te verbinden. Klik op Volgende.',async()=>{await S.pause(2); await t.click(p.cx,p.cy,900)});
p=await f.el(f.byText('button','/^Koppelen$/'));
await S.seg('Klik daarna op Koppelen. Er komt een lijstje. Kies daarin BBC micro:bit en klik op Verbinden.',async()=>{await S.hl(p); await t.move(p.cx,p.cy+50,900)});
await S.hlOff(); await shot('dl');
let x=await f.el(`document.querySelector('.modal .closeIcon, [role=dialog] .closeIcon, .ui.modal .close, .modal [aria-label*="luit"], .common-modal-header button')`,5000).catch(()=>null);
if(x) await t.click(x.cx,x.cy,300); else await t.key('Escape','Escape',27);
await sleep(600);
await S.card('Stap 5','Test je robot',['Zie je de smiley op de micro:bit?','Haal de USB-kabel los','Zet de robot op de grond','Schakelaar op ON, druk op knop A']);
await S.seg('Het programma gaat nu naar de micro:bit. Het lampje naast de USB-stekker knippert. Zie je de smiley? Dan is het klaar.');
await S.seg('Haal de USB-kabel los. Zet de robot op de grond. Zet de schakelaar op ON en druk op knop A.');
await S.seg('Rijdt de robot één seconde vooruit en stopt hij dan? Dan werkt je programma.');
await S.cardOff();

// ---------- stap 6 ----------
await S.card('Stap 6','Achteruit en een bocht',['Knop B: achteruit','Knop A en B tegelijk: een bocht']);
await S.seg('Stap 6. Achteruit en een bocht. Je robot kan ook achteruit rijden en een bocht maken. Eerst achteruit.');
await S.cardOff();
p={cx:1514,cy:863};
await S.seg('Het werkveld raakt vol. Klik rechtsonder op het minnetje. Dan worden de blokken kleiner.',async()=>{await t.move(p.cx,p.cy,900); await S.pause(.8); const h0=(await B.wsBlock(/^wanneerknop/,0)).h; await t.click(p.cx,p.cy,200); await sleep(3000); if(Math.abs((await B.wsBlock(/^wanneerknop/,0)).h-h0)<1){ await b.ev(`document.querySelector('.zoomout-editortools-btn').click()`); await sleep(1200);} });
let a=await B.wsBlock(/^wanneerknop/,0); let st=await B.wsBlock(/^stel/,0); z=a.h/207; await shot('zoom');
await S.seg('Sleep uit Invoer nog een blok wanneer knop A naar het werkveld. Het blok is eerst grijs.',async()=>{await B.dragFromFly('Invoer',/^wanneerknop/,a.x,a.y+a.h+24*z)});
await S.seg('Klik op de A en kies B. Nu krijgt het blok kleur.',async()=>{await B.choose('A',-1,'B')});
await S.seg('Bouw de rest net als bij knop A. Eerst het blok stel linker motor. Kies beide motoren, en bij de richting achteruit in plaats van vooruit. Daarna pauzeer 1000 en stop beide motoren.',async()=>{await motorProgramma({motor:'beide motoren',richting:'achteruit',ms:1000})});
await shot('knopB');
await S.seg('Nu de bocht. De Maqueen heeft geen stuur. Hij maakt een bocht door maar één wiel te laten draaien.',async()=>{await t.move(1250,300)});
const o2=await B.wsBlock(/^bijopstarten/);
await S.seg('Sleep nog een blok wanneer knop A naar het werkveld. Klik op de A en kies A plus B. Dat betekent: de knoppen A en B tegelijk.',async()=>{await B.dragFromFly('Invoer',/^wanneerknop/,o2.x+o2.w+50,o2.y); await B.choose('A',-1,'A + B')});
await S.seg('Bouw het programma. Let op: hier draait alleen de rechter motor. De pauze is 500. Aan het eind staat stop beide motoren.',async()=>{await motorProgramma({motor:'rechter motor',richting:'vooruit',ms:500})});
await S.seg('Zo ziet je programma er nu uit. Klik op Downloaden en test de robot op de grond. Druk op B voor achteruit. Druk tegelijk op A en B voor de bocht.',async()=>{await t.move(1300,700)}); await shot('eind');
await S.card('Jouw opdracht','Maak een kwartslag',['Een kwartslag is een haakse bocht','Verander het getal bij pauzeer','Te ver? Maak het getal kleiner','Schrijf het getal op bij vraag 2']);
await S.seg('Jouw opdracht. Laat de robot precies een kwartslag draaien. Dat is een haakse bocht, zoals de hoek van een tafel.');
await S.seg('Verander daarvoor het getal bij pauzeer en download opnieuw. Draait hij te ver? Maak het getal kleiner. Draait hij te weinig? Maak het groter. Test na elke verandering.');
await S.seg('Schrijf het getal dat werkt op bij vraag 2 in je boekje.');
await S.card('Les 1','Klaar!',['De robot rijdt vooruit met knop A','Achteruit met knop B','Een kwartslag met A en B tegelijk','Zet de schakelaar weer op OFF']);
await S.seg('Klaar met les 1? Zet de schakelaar van de robot weer op OFF. Tot de volgende les.');
await S.pause(1.5);
await S.stop();
console.log('segmenten',S.cues.length,'duur',S.now().toFixed(1),'frames',S.frames.length);
b.close(); process.exit(0);
