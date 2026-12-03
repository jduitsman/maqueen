import {sleep} from './lib.mjs';
export const DEEP=`window.__deep=function(sel){const out=[];const walk=r=>{for(const e of r.querySelectorAll(sel))out.push(e);for(const e of r.querySelectorAll('*'))if(e.shadowRoot)walk(e.shadowRoot)};walk(document);return out};
window.__vis=function(e){const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight};
window.__any=function(sel,re){return window.__deep(sel).filter(e=>e.getBoundingClientRect().width>0&&re.test((e.textContent||'').replace(/\\s+/g,' ').trim())).sort((a,b)=>a.textContent.length-b.textContent.length)};
window.__txt=function(sel,re){return window.__deep(sel).filter(e=>window.__vis(e)&&re.test((e.textContent||'').replace(/\\s+/g,' ').trim())).sort((a,b)=>a.textContent.length-b.textContent.length)};`;
export function tm(b,t){
  async function init(){await b.ev(DEEP)}
  async function rects(expr){await init();return JSON.parse((await b.ev(`JSON.stringify((${expr}).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,cx:r.x+r.width/2,cy:r.y+r.height/2,t:(e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,60),tag:e.tagName}}))`))||'[]')}
  async function wait(expr,idx=0,timeout=20000){const t0=Date.now();while(Date.now()-t0<timeout){const l=await rects(expr);const i=idx<0?l.length+idx:idx;if(l[i])return l[i];await sleep(300)}throw new Error('TM niet gevonden: '+expr)}
  async function into(expr,idx=0){await init();await b.ev(`(()=>{const l=${expr};const e=l[${idx}<0?l.length+${idx}:${idx}];if(e)e.scrollIntoView({block:'center',behavior:'smooth'})})()`);await sleep(900)}
  async function hold(r,ms){await t.move(r.cx,r.cy);await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x:r.cx,y:r.cy,button:'left',buttons:1,clickCount:1});await sleep(ms);await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:r.cx,y:r.cy,button:'left',buttons:0,clickCount:1});await sleep(600)}
  return {init,rects,wait,into,hold};
}
