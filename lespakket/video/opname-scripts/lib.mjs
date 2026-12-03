import {spawn} from 'child_process';
import fs from 'fs';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function launch(port=9400,w=1280,h=720,lang='nl',dsf=1,extra=[]){
  const ch=spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",['--headless=new','--disable-gpu',`--remote-debugging-port=${port}`,`--user-data-dir=/tmp/rec/prof${port}`,`--lang=${lang}`,`--accept-lang=${lang}-NL`,`--window-size=${w},${h}`,...extra,'about:blank'],{stdio:'ignore'});
  await sleep(3000);
  const tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};const events=[];const hook={fn:null};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id]}else if(m.method&&hook.fn)hook.fn(m)};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
  const ev=async x=>{const r=await Promise.race([send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true}),new Promise(res=>setTimeout(()=>res({}),20000))]);return r.result?.result?.value};
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf,mobile:false});
  return {ch,ws,send,ev,events,hook,w,h,close:()=>{ws.close();ch.kill()}};
}
export function tools(b){
  let cx=800, cy=500;
  const cur=`(()=>{if(document.getElementById('__cur'))return;const d=document.createElement('div');d.id='__cur';d.style.cssText='position:fixed;left:0;top:0;width:28px;height:28px;z-index:2147483647;pointer-events:none;transform:translate(${cx}px,${cy}px)';d.innerHTML='<svg width="28" height="28" viewBox="0 0 28 28"><path d="M3 2l0 20 5.5-5 3.5 8 3.4-1.5-3.5-7.8 7.6-.2z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';document.documentElement.appendChild(d);const r=document.createElement('div');r.id='__ring';r.style.cssText='position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:4px solid #ffcc00;z-index:2147483646;pointer-events:none;opacity:0;transition:opacity .25s';document.documentElement.appendChild(r);})()`;
  const ensure=()=>b.ev(cur);
  const setCur=(x,y)=>b.ev(`(()=>{const d=document.getElementById('__cur');if(d)d.style.transform='translate(${x}px,${y}px)'})()`);
  async function move(x,y,ms=700,buttons=0){
    await ensure();
    const n=Math.max(6,Math.round(ms/35)); const sx=cx, sy=cy;
    for(let i=1;i<=n;i++){const t=i/n, e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2; const px=sx+(x-sx)*e, py=sy+(y-sy)*e;
      await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:px,y:py,button:buttons?'left':'none',buttons});
      await setCur(px,py); await sleep(30);}
    cx=x;cy=y;
  }
  async function ring(){await b.ev(`(()=>{const r=document.getElementById('__ring');if(!r)return;r.style.transform='translate(${cx}px,${cy}px)';r.style.opacity=1;setTimeout(()=>r.style.opacity=0,350)})()`)}
  async function click(x,y,ms=700){await move(x,y,ms);await ring();await sleep(150);
    await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,button:'none',buttons:0});await sleep(60);
    await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',buttons:1,clickCount:1});await sleep(110);
    await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',buttons:0,clickCount:1});await sleep(300);}
  async function drag(x1,y1,x2,y2,ms=1100){await move(x1,y1,700);await ring();await sleep(200);
    await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x:x1,y:y1,button:'left',buttons:1,clickCount:1});await sleep(120);
    await move(x1+6,y1+6,120,1); await move(x2,y2,ms,1); await sleep(200);
    await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:x2,y:y2,button:'left',buttons:0,clickCount:1});await sleep(350);}
  async function type(text,delay=90){for(const c of text){await b.send('Input.insertText',{text:c});await sleep(delay);}}
  async function key(k,code,vk){await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code,windowsVirtualKeyCode:vk});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code,windowsVirtualKeyCode:vk});}
  // rect van element via JS-expressie die een element geeft
  async function rect(expr){return await b.ev(`(()=>{const e=${expr};if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}})()`)}
  async function shot(f){const r=await b.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))}
  return {move,click,drag,type,key,rect,shot,ensure,pos:()=>({cx,cy})};
}
export async function connect(port,w=1600,h=900){
  const tabs=await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend[m.id]){pend[m.id](m);delete pend[m.id]}};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result?.result?.value};
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  return {ws,send,ev,w,h,close:()=>ws.close()};
}

export function mc(b,t){
  const clean="replace(/[^\\w &:+\\-()\"<>=.,?…]/g,'').replace(/\\s+/g,' ').trim()";
  async function catPos(n){return await b.ev(`(()=>{const e=[...document.querySelectorAll('.blocklyTreeRow')].find(e=>e.textContent.${clean}==${JSON.stringify(n)}&&e.getBoundingClientRect().width>0);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`)}
  async function cat(n){const p=await catPos(n);if(!p)throw new Error('categorie niet gevonden: '+n);await t.click(p[0],p[1]);await sleep(1300);if((await fly()).length==0){await t.click(p[0],p[1],200);await sleep(1300)}}
  async function fly(){return JSON.parse(await b.ev(`JSON.stringify([...document.querySelectorAll('.blocklyFlyout .blocklyBlockCanvas > .blocklyDraggable')].map(e=>{const r=e.getBoundingClientRect();return {t:e.textContent.${clean},x:r.x,y:r.y,w:r.width,h:r.height}}).filter(o=>o.w>0))`))}
  async function ws(){return JSON.parse(await b.ev(`JSON.stringify([...document.querySelectorAll('.blocklyWorkspace > .blocklyBlockCanvas .blocklyDraggable')].filter(e=>!e.closest('.blocklyFlyout')).map(e=>{const r=e.getBoundingClientRect();const own=[...e.children].filter(c=>c.tagName=='g'&&!c.classList.contains('blocklyDraggable')||c.tagName=='text').map(c=>c.textContent).join(' ');return {t:own.${clean},x:r.x,y:r.y,w:r.width,h:r.height}}))`))}
  return {cat,catPos,fly,ws};
}
export function finder(b){
  // wacht tot een element bestaat en zichtbaar is; geeft rechthoek
  async function el(expr,timeout=25000){const t0=Date.now();while(Date.now()-t0<timeout){const r=await b.ev(`JSON.stringify((()=>{try{const e=${expr};if(!e)return null;const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return null;return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}}catch(err){return null}})())`);if(r&&r!=='null')return JSON.parse(r);await sleep(300)}throw new Error('niet gevonden: '+expr)}
  const byText=(sel,re)=>`[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e=>${re}.test((e.textContent||'').replace(/\\s+/g,' ').trim())&&e.getBoundingClientRect().width>0).sort((a,b)=>a.textContent.length-b.textContent.length)[0]`;
  return {el,byText};
}
export function build(b,t,m,f){
  const norm=s=>s.replace(/\s+/g,'');
  async function flyBlock(re){const l=await m.fly();const o=l.find(o=>re.test(norm(o.t)));if(!o)throw new Error('flyout-blok niet gevonden '+re+' in '+l.map(o=>o.t).join(' | '));return o}
  async function dragFromFly(cat,re,tx,ty,ms=1300,once=false){
    for(let k=0;k<(once?1:3);k++){const n0=(await m.ws()).length;await m.cat(cat);await sleep(500);let o=await flyBlock(re);
      if(o.y+o.h>t0h()-40||o.y<70){await b.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:o.x+30,y:400,deltaX:0,deltaY:o.y-300});await sleep(700);o=await flyBlock(re)}
      await t.drag(o.x+18,o.y+14,tx+18,ty+14,ms);await sleep(600);
      if(once||(await m.ws()).length>n0)return;}
    throw new Error('slepen mislukt: '+re)}
  const t0h=()=>b.h;
  async function wsBlocks(){return await m.ws()}
  async function wsBlock(re,idx=0){const l=(await m.ws()).filter(o=>re.test(norm(o.t)));return l[idx<0?l.length+idx:idx]}
  // veld (dropdown of getal) in het werkveld: n-de voorkomen van tekst
  async function field(txt,idx=-1){const r=await b.ev(`JSON.stringify((()=>{const l=[...document.querySelectorAll('.blocklyWorkspace > .blocklyBlockCanvas .blocklyEditableText, .blocklyWorkspace > .blocklyBlockCanvas .blocklyEditableField')].filter(e=>!e.closest('.blocklyFlyout')&&e.textContent.replace(/\u00a0/g,' ').replace(/[^\\w +]/g,'').replace(/\\s+/g,' ').trim()==${JSON.stringify(txt)});const i=${idx}<0?l.length+${idx}:${idx};const e=l[i];if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,n:l.length}})())`);return r?JSON.parse(r):null}
  async function choose(txt,idx,option){const p=await field(txt,idx);if(!p)throw new Error('veld niet gevonden: '+txt);
    const q=`[...document.querySelectorAll('.blocklyDropDownDiv .blocklyMenuItem, .blocklyDropDownDiv .goog-menuitem, .blocklyWidgetDiv .blocklyMenuItem, .blocklyWidgetDiv .goog-menuitem')].find(e=>e.textContent.replace(/\u00a0/g,' ').replace(/[^\\w +]/g,'').replace(/\\s+/g,' ').trim()==${JSON.stringify(option)})`;
    let o=null;for(let k=0;k<3&&!o;k++){await t.click(p.cx,p.cy,k?200:700);await sleep(600);o=await f.el(q,3500).catch(()=>null)}
    if(!o)throw new Error('optie niet gevonden: '+option);
    await t.click(o.cx,o.cy);await sleep(500);
    for(let k=0;k<2;k++){const still=await f.el(q,700).catch(()=>null);if(!still)break;await t.click(still.cx,still.cy,200);await sleep(500)}}
  async function setNumber(txt,idx,val){const p=await field(txt,idx);if(!p)throw new Error('getalveld niet gevonden: '+txt);
    let ok=false;for(let k=0;k<3&&!ok;k++){await t.click(p.cx,p.cy,k?200:700);await sleep(500);ok=await b.ev(`!!document.querySelector('.blocklyHtmlInput')`)}
    await b.ev(`(()=>{const i=document.querySelector('.blocklyHtmlInput');if(i){i.select()}})()`);await sleep(150);
    await t.type(String(val),140);await sleep(300);await t.key('Enter','Enter',13);await sleep(500)}
  async function images(){return JSON.parse(await b.ev(`JSON.stringify([...document.querySelectorAll('.blocklyWorkspace > .blocklyBlockCanvas image')].filter(e=>!e.closest('.blocklyFlyout')&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}}))`))}
  async function fields(txt){return JSON.parse(await b.ev(`JSON.stringify([...document.querySelectorAll('.blocklyWorkspace > .blocklyBlockCanvas .blocklyEditableField, .blocklyWorkspace > .blocklyBlockCanvas .blocklyLabelField')].filter(e=>!e.closest('.blocklyFlyout')&&e.textContent.replace(/\u00a0/g,' ').replace(/[^\\w +"]/g,'').replace(/\\s+/g,' ').trim()==${JSON.stringify(txt)}).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2}}))`))}
  return {dragFromFly,wsBlock,wsBlocks,field,fields,images,choose,setNumber,flyBlock};
}

import {execSync} from 'child_process';
export function studio(b,t,{fast=false,dir='out',voice='Xander'}={}){
  fs.mkdirSync(dir+'/frames',{recursive:true});
  let recOn=false, frames=[], t0=0; const cues=[];
  let off=0, cutting=false;
  const now=()=>(Date.now()-t0-off)/1000;
  // knipt wachttijd uit de opname: de tijd die fn duurt telt niet mee (er blijft 'keep' seconden over)
  async function cut(fn,keep=0){ const a=Date.now(); cutting=true; try{ return await fn() } finally { off+=Math.max(0,Date.now()-a-keep*1000); cutting=false } }
  function start(){t0=Date.now(); if(!fast){recOn=true;
      b.hook.fn=m=>{ if(m.method==='Page.screencastFrame'){ if(cutting){ b.send('Page.screencastFrameAck',{sessionId:m.params.sessionId}); return } const ts=now(); const f=`${dir}/frames/f${String(frames.length).padStart(6,'0')}.jpg`; fs.writeFileSync(f,Buffer.from(m.params.data,'base64')); frames.push([f,ts]); b.send('Page.screencastFrameAck',{sessionId:m.params.sessionId}); } };
      b.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1920,maxHeight:1080,everyNthFrame:1}); }}
  async function stop(){ if(recOn){ await b.send('Page.stopScreencast'); recOn=false; if(frames.length) frames.push([frames[frames.length-1][0],now()]); }
    fs.writeFileSync(dir+'/frames.txt',frames.map(f=>f[0]+'\t'+f[1].toFixed(3)).join('\n')); fs.writeFileSync(dir+'/cues.json',JSON.stringify(cues,null,1));}
  const durCache={};
  function sayDur(text){ if(durCache[text])return durCache[text]; const f=dir+'/_say.aiff'; fs.writeFileSync(dir+'/_say.txt',text); execSync(`say -v ${voice} -f ${dir}/_say.txt -o ${f}`); const o=execSync(`afinfo ${f}`).toString(); const d=parseFloat(/estimated duration: ([\d.]+)/.exec(o)[1]); durCache[text]=d; return d; }
  async function seg(text,action,{pad=0.8,scale=1.18}={}){ const d=sayDur(text); const start=now(); cues.push({n:cues.length+1,start,dur:d,text}); if(action) await action(); const need=d*scale+pad; const el=now()-start; if(!fast&&el<need) await sleep((need-el)*1000); cues[cues.length-1]; }
  async function pause(s){ if(!fast) await sleep(s*1000) }
  // kaart (volledig scherm) en markering
  async function card(kicker,title,lines=[]){ await b.ev(`(()=>{let d=document.getElementById('__card');if(!d){d=document.createElement('div');d.id='__card';document.documentElement.appendChild(d)}d.style.cssText='position:fixed;inset:0;z-index:2147483645;background:#16213a;color:#fff;font-family:Avenir Next,Helvetica Neue,Arial,sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 140px';d.innerHTML=${JSON.stringify(`<div style="font-size:26px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:#8fb0ff;margin-bottom:18px">${kicker}</div><div style="font-size:74px;font-weight:800;line-height:1.1;margin-bottom:34px">${title}</div>`+lines.map(l=>`<div style="font-size:36px;line-height:1.45;margin-bottom:14px;display:flex;gap:18px"><span style="color:#8fb0ff">●</span><span>${l}</span></div>`).join(''))};const c=document.getElementById('__cur');if(c)c.style.display='none'})()`); await sleep(250) }
  async function cardOff(){ await b.ev(`(()=>{const d=document.getElementById('__card');if(d)d.remove();const c=document.getElementById('__cur');if(c)c.style.display=''})()`); await sleep(200) }
  async function hl(r,padd=6){ await b.ev(`(()=>{let d=document.getElementById('__hl');if(!d){d=document.createElement('div');d.id='__hl';document.documentElement.appendChild(d)}d.style.cssText='position:fixed;z-index:2147483644;pointer-events:none;border:5px solid #ff2d55;border-radius:12px;box-shadow:0 0 0 4px #fff8;left:${r.x-padd}px;top:${r.y-padd}px;width:${r.w+2*padd}px;height:${r.h+2*padd}px'})()`) }
  async function hlOff(){ await b.ev(`(()=>{const d=document.getElementById('__hl');if(d)d.remove()})()`) }
  return {start,stop,seg,pause,card,cardOff,hl,hlOff,cues,now,frames,cut};
}
