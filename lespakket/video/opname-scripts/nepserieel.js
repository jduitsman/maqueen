(()=>{
 if(!/jduitsman\.github\.io/.test(location.host)) return;
 const PAT={vooruit:['..#..','.###.','#.#.#','..#..','..#..'],links:['..#..','.#...','#####','.#...','..#..'],rechts:['..#..','...#.','#####','...#.','..#..'],smiley:['.....','.#.#.','.....','#...#','.###.'],leeg:['.....','.....','.....','.....','.....']};
 let el=null, laatst='smiley';
 function teken(naam){ laatst=naam; if(!el) return; const p=PAT[naam]||PAT.leeg; el.querySelectorAll('i').forEach((d,k)=>{const on=p[Math.floor(k/5)][k%5]==='#'; d.style.background=on?'#ff3b30':'#3a1a1a'; d.style.boxShadow=on?'0 0 10px #ff3b30':'none'}); }
 window.__mb={ show(){ if(el) return; el=document.createElement('div'); el.style.cssText='position:fixed;right:28px;top:120px;z-index:2147483600;background:#16213a;color:#fff;border-radius:18px;padding:16px 18px 18px;font-family:Avenir Next,Helvetica Neue,Arial,sans-serif;box-shadow:0 8px 30px #0006;width:230px';
   el.innerHTML='<div style="font-size:15px;font-weight:700;margin-bottom:10px">Dit zie je op de micro:bit</div><div style="background:#111;border-radius:12px;padding:16px;display:grid;grid-template-columns:repeat(5,1fr);gap:10px">'+'<i style="display:block;width:22px;height:22px;border-radius:5px"></i>'.repeat(25)+'</div>'; document.documentElement.appendChild(el); teken(laatst) }, hide(){ if(el){el.remove();el=null} } };
 let buf='';
 const dec=new TextDecoder();
 const nepPoort={ async open(){ await new Promise(r=>setTimeout(r,700)) }, async close(){}, getInfo(){return {usbVendorId:0x0d28}},
   writable:new WritableStream({write(chunk){ buf+=dec.decode(chunk); let i; while((i=buf.indexOf('\n'))>=0){ const w=buf.slice(0,i).trim(); buf=buf.slice(i+1); teken(w==='vooruit'||w==='links'||w==='rechts'?w:'leeg') } }}),
   readable:new ReadableStream({start(){}}) };
 const s={ requestPort:async()=>{ await new Promise(r=>setTimeout(r,900)); return nepPoort }, getPorts:async()=>[], addEventListener(){}, removeEventListener(){} };
 try{ Object.defineProperty(navigator,'serial',{value:s,configurable:true}) }catch(e){}
})();
