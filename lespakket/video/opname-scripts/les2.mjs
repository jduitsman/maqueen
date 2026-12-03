import {launch,sleep,tools,finder,studio} from './lib.mjs';
import {tm} from './tmlib.mjs';
import fs from 'fs';
const FAST=process.argv.includes('--fast');
const PORT=FAST?9471:9470;
fs.rmSync(`/tmp/rec/prof${PORT}`,{recursive:true,force:true});
const b=await launch(PORT,1600,900,'nl',1); const t=tools(b); const T=tm(b,t);
const S=studio(b,t,{fast:FAST,dir:'/tmp/rec/les2'});
const shot=async n=>{ if(FAST) await t.shot(`/tmp/rec/les2/chk-${n}.png`) };
const cam=c=>b.ev(`window.__cam&&(window.__cam.card=${JSON.stringify(c)})`);
const HOLD=FAST?1500:4300;
const LAB="__deep('tm-editable-label').filter(e=>e.getBoundingClientRect().width>0)";
async function label(i){ await T.into(LAB,i); return await T.wait(LAB,i) }
async function hernoem(i,naam){ const l=await label(i); await t.click(l.x+l.w-12,l.cy); await sleep(500); await t.type(naam,FAST?20:170); await S.pause(.4); await t.key('Enter','Enter',13); await sleep(500) }
async function webcamKnop(i){ const l=await label(i); return (await T.rects("__txt('button',/^Webcam$/)")).filter(o=>o.y>l.y).sort((a,b)=>a.y-b.y)[0] }
async function opneemKnop(i){ const l=await label(i); return (await T.rects("__txt('button',/Ingedrukt houden/)")).filter(o=>o.y>l.y).sort((a,b)=>a.y-b.y)[0] }
async function openWebcam(i,ms=900){ for(let k=0;k<4;k++){ let ok=await opneemKnop(i); if(ok) return ok; const wk=await webcamKnop(i); if(wk) await t.click(wk.cx,wk.cy,k?300:ms); for(let q=0;q<12;q++){ await sleep(500); ok=await opneemKnop(i); if(ok){ await sleep(1500); return await opneemKnop(i) } } } throw new Error('webcam ging niet open bij klasse '+i) }
async function train(){ await sluitPopup(); const tr=await T.wait("__txt('button',/^Model trainen$/)",0); await t.move(tr.cx,tr.cy,900); await S.pause(.8); await t.click(tr.cx,tr.cy,200); }
async function wachtGetraind(){ await S.pause(7); await S.cut(async()=>{ await T.wait("__txt('*',/^Model getraind$/)",0,600000); await sleep(1500) }); }
async function popupX(){ const h=(await T.rects("__txt('*',/^[123]\\. (Voorbeelden verzamelen|Je model trainen|Je model exporteren)$/)"))[0]; return h?{x:h.x+249,y:h.cy}:null }
async function sluitPopup(){ const p=await popupX(); if(p){ await t.click(p.x,p.y); await sleep(700) } }
const kaartenHtml=`<div style="display:flex;gap:30px;margin-top:26px">`+['vooruit','links','rechts','stop'].map(n=>`<img data-k="${n}" style="width:230px;height:230px;border-radius:18px">`).join('')+`</div>`;

await b.send('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('/tmp/rec/nepcam.js','utf8')});
await b.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:'/tmp/rec/dl'}).catch(()=>{});
await b.send('Page.navigate',{url:'about:blank'}); await sleep(600);
S.start();

await S.card('Les 2','Train je eigen AI',['Je leert een AI jouw kaarten herkennen','Je test hoe goed je AI werkt']);
await S.seg('Les 2. Train je eigen AI. In les 1 heb je de robot geprogrammeerd. Jij bedacht elke stap. Een AI werkt anders. Je laat hem heel veel voorbeelden zien en zegt erbij wat het is.');
await S.card('Zo werkt het','Klasse, voorbeeld, model',['Een klasse is iets dat je AI moet herkennen','Een voorbeeld is één plaatje van een klasse','Trainen: de AI zoekt zelf uit waaraan hij het herkent','Wat je daarna hebt, heet een model']);
await S.seg('Elk ding dat je AI moet herkennen heet een klasse. Jouw AI krijgt vijf klassen: neutraal, vooruit, links, rechts en stop. Neutraal betekent: er is geen kaart in beeld.');

// ---------- stap 1 ----------
await S.card('Stap 1','Pak je kaarten',['Vier kaarten, elk met een eigen kleur en een eigen woord','Houd een kaart altijd rechtop, met het woord onderaan']);
await b.ev(`(()=>{const d=document.getElementById('__card');d.insertAdjacentHTML('beforeend',${JSON.stringify(kaartenHtml)});for(const i of d.querySelectorAll('img[data-k]'))i.src=window.__SRC[i.dataset.k]})()`);
await S.seg('Stap 1. Pak je kaarten. Je docent geeft jullie vier kaarten: vooruit, links, rechts en stop. Elke kaart heeft een eigen kleur en een eigen woord.');
await S.seg('Houd een kaart altijd rechtop, met het woord onderaan. Dan wijst de pijl de goede kant op.');

// ---------- stap 2 ----------
await S.card('Stap 2','Open Teachable Machine',['Ga naar teachablemachine.withgoogle.com','Klik op Aan de slag','Kies Projectafbeelding']);
const nav=b.send('Page.navigate',{url:'https://teachablemachine.withgoogle.com/'});
await S.seg('Stap 2. Open Teachable Machine en maak vijf klassen. Ga naar teachablemachine punt withgoogle punt com.',async()=>{await nav; await sleep(7000)});
await S.cardOff(); await t.ensure(); await S.pause(1); await shot('home');
let p=await T.wait("__txt('a, button',/^Aan de slag$/)",-1);
await S.seg('Dit is de startpagina. Klik op Aan de slag.',async()=>{await t.move(p.cx,p.cy,900); await S.pause(1.2); await t.click(p.cx,p.cy,200); await sleep(3500)});
await t.ensure(); await shot('nieuw');
p=await T.wait("__txt('*',/^Projectafbeelding$/)",0);
await S.seg('Je ziet de pagina Nieuw project. Kies Projectafbeelding.',async()=>{await S.hl({x:p.x-25,y:p.y-165,w:320,h:330}); await t.move(p.cx,p.cy-60,900); await S.pause(1.5); await S.hlOff(); await t.click(p.cx,p.cy-60,200); await sleep(1500)});
// soms volgt een keuze 'Standaard afbeeldingsmodel'
let std=await T.wait("__txt('*',/^Model voor standaard afbeelding$/)",0,6000).catch(()=>null);
if(std){ await S.seg('Er komt een venster. Kies links Model voor standaard afbeelding.',async()=>{await S.hl({x:357,y:310,w:424,h:318},0); await t.move(std.cx,std.cy+80,900); await S.pause(1.5); await S.hlOff(); await t.click(std.cx,std.cy+80,200); }); }
await T.wait(LAB,0,40000); await sleep(2500); await t.ensure(); await shot('editor');
await S.seg('Is de pagina in het Engels? Kies dan helemaal rechtsonder in het lijstje Nederlands.',async()=>{await S.hl({x:1204,y:874,w:182,h:22}); await t.move(1290,860)});
await S.hlOff();
let pop=await popupX();
if(pop) await S.seg('Zie je een blauw vakje met uitleg? Klik op het kruisje om het te sluiten.',async()=>{await t.move(pop.x,pop.y,900); await S.pause(1); await t.click(pop.x,pop.y,200); await sleep(600)});
await S.seg('Je ziet Class 1 en Class 2. Klik op het potloodje naast Class 1. Typ neutraal en druk op Enter.',async()=>{await hernoem(0,'neutraal')});
await S.seg('Noem Class 2 op dezelfde manier vooruit.',async()=>{await hernoem(1,'vooruit')});
let namen=['links','rechts','stop'];
for(let k=0;k<3;k++){
  const tekst=k==0?'Klik onderaan op Een klasse toevoegen. Noem die klasse links.':(k==1?'Voeg nog een klasse toe. Noem die rechts.':'En nog een. Noem die stop.');
  await S.seg(tekst,async()=>{ await T.into("__any('*',/^Een klasse toevoegen$/)",0); const a=await T.wait("__txt('*',/^Een klasse toevoegen$/)",0); await t.click(a.cx,a.cy); await sleep(900); const n=(await T.rects(LAB)).length-1; await hernoem(n,namen[k]) });
}
await S.seg('Let op. Typ de namen precies zo: alleen kleine letters, zonder spaties. Je micro:bit en je robot zoeken later naar precies deze woorden.');
await shot('klassen');

// ---------- stap 3 ----------
await S.card('Stap 3','Verzamel voorbeelden',['Ongeveer 100 voorbeelden per klasse','Beweeg de kaart: dichtbij, ver weg, schuin','Begin met neutraal: geen kaart in beeld']);
await S.seg('Stap 3. Verzamel voorbeelden. Je AI leert van voorbeelden. Je maakt er ongeveer honderd per klasse.');
await S.cardOff(); await cam('neutraal');
let w=await webcamKnop(0);
await S.seg('Klik bij neutraal op Webcam. Vraagt de browser of de camera gebruikt mag worden? Klik op Toestaan.',async()=>{await t.move(w.cx,w.cy,900); await S.pause(.8); await openWebcam(0,200)});
let r=await opneemKnop(0);
await S.seg('Zorg dat alleen jouw gezicht in beeld is, zonder kaart. Houd de blauwe knop ingedrukt tot er ongeveer honderd plaatjes zijn. Beweeg intussen een beetje.',async()=>{await S.pause(2.5); await T.hold(r,HOLD)});
await S.seg('Zo leert je AI: geen kaart betekent niets doen.');
const zinnen={vooruit:'Klik nu bij vooruit op Webcam. De een houdt de kaart met de pijl omhoog voor de camera. De ander houdt de blauwe knop ingedrukt.',links:'Doe hetzelfde bij links, met de blauwe kaart.',rechts:'Dan rechts, met de gele kaart.',stop:'En als laatste stop, met de rode kaart.'};
let idx=1;
for(const n of ['vooruit','links','rechts','stop']){
  await S.seg(zinnen[n],async()=>{ await cam(n); const ok=await openWebcam(idx); await T.hold(ok,HOLD) });
  if(n==='vooruit') await S.seg('Beweeg de kaart intussen langzaam: dichterbij, verder weg, een beetje schuin, naar links en naar rechts in beeld. Laat de knop los bij ongeveer honderd plaatjes.');
  idx++;
}
await S.seg('Waarom moet je de kaart bewegen? Een AI leert alleen van wat hij te zien krijgt. Ziet hij de kaart alleen recht en dichtbij? Dan herkent hij hem straks niet als je hem schuin of ver weg houdt.');
await S.seg('Staan bij jou de letters in spiegelbeeld? Dat is goed. Laat het zo staan en verander het niet tijdens het opnemen.');
await shot('voorbeelden');

// ---------- stap 4 ----------
await S.card('Stap 4','Train je model',['Klik op Model trainen','Blijf op dit tabblad','Wacht tot er Model getraind staat']);
await S.seg('Stap 4. Train je model.');
await S.cardOff();
await S.seg('Klik op Model trainen.',async()=>{await train()});
await S.seg('Nu even wachten. Blijf op dit tabblad. Klik niet weg en open geen ander tabblad. Anders stopt het trainen.',async()=>{await wachtGetraind()});
await S.seg('Klaar. Er staat nu Model getraind.',async()=>{const g=await T.wait("__txt('*',/^Model getraind$/)",0); await S.hl(g,8); await t.move(g.cx,g.cy+40)});
await S.hlOff(); await shot('getraind');

// ---------- stap 5 ----------
await S.card('Stap 5','Test je AI',['Houd een kaart voor de camera','Kijk naar de balken bij Uitvoer','Vul de tabel in bij vraag 3']);
await S.seg('Stap 5. Test je AI.');
await S.cardOff(); await cam('neutraal');
pop=await popupX();
if(pop) await S.seg('Zie je weer een blauw vakje? Klik op het kruisje.',async()=>{await t.click(pop.x,pop.y,900); await sleep(600)});
let uit=await T.wait("__txt('*',/^Uitvoer$/)",0);
await S.seg('Rechts staat Voorbeeld bekijken. Je ziet het camerabeeld en daaronder bij Uitvoer een balk per klasse. De balk laat zien hoe zeker je AI is, in procenten.',async()=>{await S.hl({x:uit.x-18,y:uit.y-10,w:300,h:270}); await t.move(uit.x+140,uit.y-40)});
await S.hlOff();
await S.seg('Houd de kaart vooruit voor de camera. De balk bij vooruit wordt lang.',async()=>{await cam('vooruit')});
await S.seg('Nu de kaart links.',async()=>{await cam('links'); await S.pause(2.5)});
await S.seg('De kaart rechts.',async()=>{await cam('rechts'); await S.pause(2.5)});
await S.seg('En de kaart stop.',async()=>{await cam('stop'); await S.pause(2.5)});
await S.seg('Haal de kaart weg. Je AI zegt nu neutraal.',async()=>{await cam('neutraal'); await S.pause(2)});
await shot('test');
await S.seg('Doe de zeven tests uit je boekje en vul de tabel in bij vraag 3. Schrijf op wat je AI zegt, hoe zeker hij is, en of het goed is.');

// ---------- stap 6 ----------
await S.card('Stap 6','Maak je AI beter',['Kies de test die het slechtst ging','Neem bij die klasse 30 voorbeelden extra op','Train opnieuw en test opnieuw']);
await S.seg('Stap 6. Maak je AI beter. Kies de test die het slechtst ging. Neem bij die klasse dertig voorbeelden extra op, van precies die situatie.');
await S.cardOff();
await S.seg('Ging het bijvoorbeeld mis bij links? Neem dan bij links extra voorbeelden op.',async()=>{await cam('links'); const ok=await openWebcam(2); await T.hold(ok,FAST?700:1600)});
await S.seg('Klik weer op Model trainen en test opnieuw.',async()=>{await train(); await wachtGetraind(); await sluitPopup(); await cam('neutraal')});

// ---------- stap 7 ----------
await S.card('Stap 7','Bewaar je werk',['Sla deze stap niet over','Bewaar je project: een bestand dat eindigt op .tm','Zet je model online en bewaar de link']);
await S.seg('Stap 7. Bewaar je werk. Sla deze stap niet over. Als je het tabblad sluit zonder te bewaren, ben je alles kwijt.');
await S.cardOff();
await S.seg('Eerst je project. Klik linksboven op de drie streepjes.',async()=>{await t.move(32,32,900); await S.pause(.8); await t.click(32,32,200); await sleep(1000)});
let d=await T.wait("__txt('*',/^Project downloaden als bestand$/)",0);
await S.seg('Kies Project downloaden als bestand. Je krijgt een bestand dat eindigt op punt t m. Dat heb je in les 5 weer nodig.',async()=>{await S.hl(d,0); await t.move(d.cx,d.cy,900); await S.pause(2); await S.hlOff(); await t.click(d.cx,d.cy,200); await sleep(1500)});
await S.seg('Zet het bestand op een plek waar jullie allebei bij kunnen, zoals OneDrive of Google Drive. Alleen de map Downloads is niet genoeg.',async()=>{await t.key('Escape','Escape',27); await sleep(500); await t.click(1080,790,300)});
let e=(await T.rects("__txt('button, tm-button, div',/^Model exporteren$/)")).filter(o=>o.w<260).sort((a,b)=>a.y-b.y)[0]; console.log('export-knop',e);
await S.seg('Nu je model. Klik op Model exporteren.',async()=>{await t.move(e.cx,e.cy,900); await S.pause(.8); await t.click(e.cx,e.cy,200); await sleep(1800); if(!(await T.rects("__txt('label',/^Uploaden/)")).length){ await t.click(e.cx,e.cy,200); await sleep(1800) } });
let u=await T.wait("__txt('label',/^Uploaden \\(deelbare link\\)$/)",0);
await S.seg('Kijk of het rondje bij Uploaden, deelbare link, aan staat.',async()=>{await S.hl({x:u.x-34,y:u.y-6,w:u.w+40,h:u.h+12}); await t.move(u.cx,u.cy+30)});
let ub=await T.wait("__txt('button',/^Upload mijn model$/)",0);
await S.seg('Klik op Upload mijn model en wacht.',async()=>{await S.hl(ub,4); await t.move(ub.cx,ub.cy+30,900)});
let lk=await T.wait("__txt('*',/^Jouw deelbare link:$/)",0);
await S.seg('Onder Jouw deelbare link staat daarna de link van jouw model. Klik op Kopiëren. Plak de link in een bericht aan jezelf en schrijf hem op bij vraag 5 in je boekje.',async()=>{await S.hl({x:lk.x-6,y:lk.y-6,w:790,h:72}); await t.move(lk.x+300,lk.y+80,900)});
await S.hlOff(); await shot('export');
await S.card('Project of model?','Je hebt ze allebei nodig',['Project (.tm): al jouw werk, ook je voorbeelden','Daarmee verbeter je je AI in les 5','Model (de link): alleen wat je AI geleerd heeft','De AI-afstandsbediening gebruikt de link']);
await S.seg('Wat is het verschil? Het project is al jouw werk, ook je voorbeelden. Daarmee kun je in les 5 je AI verbeteren. Het model is alleen wat je AI geleerd heeft. De AI-afstandsbediening gebruikt de link van je model.');
await S.seg('En je foto\'s? Je voorbeelden blijven op je laptop. Alleen het model gaat naar Google. Dat zijn getallen, geen foto\'s.');
await S.card('Les 2','Klaar!',['Je AI herkent alle vijf de klassen','Het bestand dat eindigt op .tm is bewaard','De link van je model is bewaard en opgeschreven']);
await S.seg('Klaar met les 2? Controleer of je AI alle vijf de klassen herkent, of je het bestand hebt bewaard, en of je de link hebt opgeschreven. Tot de volgende les.');
await S.pause(1.5);
await S.stop();
console.log('segmenten',S.cues.length,'duur',S.now().toFixed(1),'frames',S.frames.length);
b.close(); process.exit(0);
