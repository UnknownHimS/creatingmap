(()=>{
const css=`*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none;touch-action:manipulation}
html,body{margin:0;height:100%;background:#07070b;color:#d8d8e8;font-family:ui-monospace,Menlo,monospace;overflow:hidden}
#app{max-width:820px;margin:0 auto;height:100%;display:flex;flex-direction:column;padding:8px;gap:8px}
#hud{display:flex;gap:12px}.bar{flex:1;font-size:12px}.bar i{display:block;height:12px;border:1px solid #556;border-radius:3px;margin-top:3px;overflow:hidden}.bar b{display:block;height:100%;width:100%}
#hb b{background:#e04a5a}#gb b{background:#e0a24a}
#c{width:100%;aspect-ratio:2/1;background:#0b0b12;border:1px solid #333;border-radius:8px}
#ctl{margin-top:auto;display:flex;gap:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}
button{flex:1;height:76px;font:inherit;font-size:28px;background:#1a1a24;color:#eee;border:1px solid #445;border-radius:14px}
button:active{background:#2a2a3c}#ba{flex:2;font-size:15px}button:disabled{opacity:.3}
#panel{position:fixed;inset:0;background:#000c;display:none;align-items:center;justify-content:center;padding:20px}
#card{background:#14141c;border:1px solid #667;border-radius:12px;padding:18px;max-width:420px;line-height:1.5;font-size:15px}
#card button{height:48px;font-size:16px;width:100%;margin-top:12px}
#fl{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none}
#fl.on{animation:f var(--d,1s) steps(1) forwards}
@keyframes f{0%{opacity:1}10%{opacity:0}20%{opacity:.8}30%{opacity:0}40%{opacity:1;background:#000}85%{opacity:1;background:#000}100%{opacity:0}}
@media (orientation:landscape){#app{padding:0;gap:0}#c{position:fixed;inset:0;width:100%;height:100%;aspect-ratio:auto;object-fit:contain;border:0;border-radius:0}
#hud{position:fixed;top:6px;left:12px;right:12px;z-index:2;opacity:.9}#ctl{position:fixed;left:0;right:0;bottom:0;padding:8px 14px;z-index:2;pointer-events:none}
#ctl button{flex:none;width:76px;height:62px;opacity:.7;pointer-events:auto}#ctl #ba{margin-left:auto;width:auto;padding:0 16px;margin-right:8px}}
#opts{position:fixed;left:50%;bottom:112px;transform:translateX(-50%);display:none;flex-direction:column;gap:8px;z-index:5;width:min(88vw,440px)}
#opts button{flex:none;height:auto;min-height:48px;padding:10px 14px;font-size:15px;opacity:1;animation:pop .18s ease-out}
@keyframes pop{from{transform:scale(.85);opacity:0}}
@media (orientation:landscape){#opts{bottom:14px;width:min(44vw,340px)}}
#rs{flex:none;width:36px;height:36px;padding:0;font-size:18px;border-radius:50%;align-self:center;opacity:.8}
#hint{display:none;text-align:center;font-size:12px;color:#889}@media (orientation:portrait){#hint{display:block}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const app=document.createElement('div');
app.innerHTML=`<div id=app><div id=hud><div class=bar>HEALTH<i id=hb><b></b></i></div><div class=bar>HUNGER<i id=gb><b></b></i></div><button id=rs>↻</button></div><div id=hint>↻ Rotate your phone for a bigger view</div><canvas id=c></canvas><div id=ctl><button id=bl>◀</button><button id=br>▶</button><button id=ba disabled>-</button><button id=bj>⤒</button></div></div><div id=opts></div><div id=panel><div id=card></div></div><div id=fl></div>`;
document.body.appendChild(app);
const $=id=>document.getElementById(id);
const S={hunger:80,health:100,food:3,intro:false,notes:false};
try{Object.assign(S,JSON.parse(localStorage.getItem('stick')||'{}'))}catch(e){}
const save=()=>{if(dead)return;try{localStorage.setItem('stick',JSON.stringify(S))}catch(e){}};
const cv=$('c'),c=cv.getContext('2d'),W=800,H=400,GY=330;cv.width=W;cv.height=H;
const P={x:0,y:GY,vy:0,dir:1,t:0,lock:false,sit:0},K={l:0,r:0},B={x:0,t:0,dir:1,st:0,nx:6,on:0,say:''};
const LINES=['Do you think they are okay?','I keep hearing a hum...','Stay close.','Nice night for a mystery.','I am hungry. You?','Grey suits me, huh?','Think the government is watching?'];
let dead=0,rsT=0,talk=0,dl=null,cfg,sc,scn,cam=0,msg='',msgT=0,near=null,sv=0,last=0;
const say=(m,d=3)=>{msg=m;msgT=d};
function flicker(ms=900){const f=$('fl');f.style.setProperty('--d',ms+'ms');f.className='';void f.offsetWidth;f.className='on'}
function panel(h){$('card').innerHTML=h+'<button id=cl>Close</button>';$('panel').style.display='flex';$('cl').onclick=()=>$('panel').style.display='none'}
function txt(s,x,y,size=14,col='#cfe',al='center'){c.font=size+'px ui-monospace,Menlo,monospace';c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';s.split('\n').forEach((l,i)=>c.fillText(l,x,y+i*size*1.05))}
const hold=(id,k)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();K[k]=1});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>K[k]=0))};
hold('bl','l');hold('br','r');
const jump=()=>{if(!P.lock&&!(P.sit>0)&&P.y>=GY)P.vy=-520};
const act=()=>{if(near&&!P.lock&&$('panel').style.display!=='flex')near.act()};
$('bj').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
$('ba').addEventListener('pointerdown',e=>{e.preventDefault();act()});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),k=Math.min(r.width/W,r.height/H),x=(e.clientX-r.left-(r.width-W*k)/2)/k+cam;if(near&&Math.abs(x-near.x)<55)act()});
addEventListener('keydown',e=>{if(e.key=='ArrowLeft')K.l=1;if(e.key=='ArrowRight')K.r=1;if(e.key==' '||e.key=='ArrowUp')jump();if(e.key=='e'||e.key=='Enter')act()});
addEventListener('keyup',e=>{if(e.key=='ArrowLeft')K.l=0;if(e.key=='ArrowRight')K.r=0});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pagehide',save);
function update(dt){
 if(talk||$('panel').style.display==='flex')return;
 if(P.sit>0)P.sit-=dt;
 if(S.buddy){if(!B.on){B.on=1;B.x=P.x-40}const d=P.x-P.dir*55-B.x;
  if(Math.abs(d)>6){B.x+=Math.sign(d)*Math.min(Math.abs(d),235*dt);B.dir=Math.sign(d);B.t+=dt*11}else B.t=0;
  B.st-=dt;B.nx-=dt;if(B.nx<=0){B.nx=10+Math.random()*10;B.say=LINES[Math.floor(Math.random()*LINES.length)];B.st=3.5}}
 if(!P.lock&&!(P.sit>0)){const v=K.r-K.l;P.x=Math.max(20,Math.min(sc.w-20,P.x+v*230*dt));if(v)P.dir=v;P.t+=v?dt*11:0;
  S.hunger=Math.max(0,S.hunger-dt*.3);if(S.hunger<=0)S.health-=dt*1.5;
  if(S.health<=0){S.health=40;S.hunger=40;say('You blacked out... and came to.',4)}}
 P.vy+=1500*dt;P.y+=P.vy*dt;if(P.y>=GY){P.y=GY;P.vy=0}
 cam=Math.max(0,Math.min(sc.w-W,P.x-W/2));
 near=null;if(!P.lock)for(const it of sc.items)if(Math.abs(P.x-it.x)<45){near=it;break}
 const b=$('ba');b.disabled=!near;b.textContent=near?near.label:'-';
 msgT-=dt;
 $('hb').firstChild.style.width=Math.max(0,S.health)+'%';$('gb').firstChild.style.width=S.hunger+'%';
 cfg.tick&&cfg.tick(dt);
 sv+=dt;if(sv>2){sv=0;save()}
}
function stick(x,y,col,t,d,sit){
 const m=Math.sin(t)*9;let l=Math.abs(m)<.5?3:m;if(y<GY)l=9;
 c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();
 c.arc(x,y-62,9,0,7);c.moveTo(x,y-53);c.lineTo(x,y-26);
 if(sit){c.moveTo(x,y-26);c.lineTo(x+d*16,y-26);c.lineTo(x+d*16,y)}else{c.moveTo(x,y-26);c.lineTo(x-l,y);c.moveTo(x,y-26);c.lineTo(x+l,y)}
 c.moveTo(x,y-46);c.lineTo(x+l*.8,y-30);c.moveTo(x,y-46);c.lineTo(x-l*.8,y-30);c.stroke();
 c.fillStyle=col;c.fillRect(x+d*4-1,y-64,2,2);
}
function draw(){
 c.clearRect(0,0,W,H);c.fillStyle='#0b0b12';c.fillRect(0,0,W,H);
 c.save();c.translate(-cam,0);
 c.fillStyle='#14141c';c.fillRect(cam,GY,W,H-GY);
 sc.bg(c);
 c.strokeStyle='#445';c.lineWidth=2;c.beginPath();c.moveTo(cam,GY);c.lineTo(cam+W,GY);c.stroke();
 for(const it of sc.items)it.draw&&it.draw(c);
 cfg.over&&cfg.over(c);
 stick(P.x,P.y,'#f2f2f2',P.t,P.dir,P.sit>0);
 if(S.buddy&&B.on)stick(B.x,GY,'#9a9aa8',B.t,B.dir,0);
 if(near)txt('▼ '+near.label,near.x,GY-(near.h||100)-14,13,'#ffe9a8');
 c.restore();
 if(dl)bub(dl.who=='P'?P.x:dl.x,(dl.who=='P'?P.y:GY)-128,dl.text,dl.who=='P'?'#fffe':'#c9c9d6');else if(msgT>0)bub(P.x,P.y-128,msg,'#fffe');
 if(S.buddy&&B.st>0)bub(B.x,GY-168,B.say,'#c9c9d6');
}
function bub(x,y,m,f){c.font='bold 15px ui-monospace,monospace';c.textAlign='center';const w=c.measureText(m).width+22,bx=Math.max(w/2+4,Math.min(W-w/2-4,x-cam));c.fillStyle=f;c.fillRect(bx-w/2,y,w,28);c.fillStyle='#111';c.fillText(m,bx,y+19)}
function door(x,l,col='#8a8aa0'){c.strokeStyle=col;c.lineWidth=2;c.strokeRect(x-26,GY-92,52,92);txt('o',x+16,GY-44,14,col);if(l)txt(l,x,GY-104,13,'#778')}
const room=(name,fx,bg,items)=>({w:700,bg(){txt(name,350,50,18,'#556');door(70,'');bg(c)},items:[{x:70,h:92,label:'Back to hallway',act(){G.go('hall',fx)}},...items]});
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;update(dt);draw();requestAnimationFrame(loop)}
function reset(){dead=1;try{localStorage.removeItem('stick')}catch(e){}location.href='index.html'}
function gameover(m){talk=1;$('card').innerHTML='<b>'+m+'</b><br><br>Game over.<button id=cl>Restart</button>';$('panel').style.display='flex';$('cl').onclick=reset}
$('rs').onclick=()=>{const b=$('rs');if(rsT){reset();return}b.textContent='?';b.style.background='#6a2230';rsT=setTimeout(()=>{rsT=0;b.textContent='↻';b.style.background=''},2500)};
function line(who,x,text,next){talk=1;dl={who,x,text};setTimeout(()=>{dl=null;talk=0;next&&next()},Math.max(1800,text.length*60))}
function pick(o){talk=1;const b=$('opts');b.innerHTML=o.map((q,i)=>'<button data-i='+i+'>'+q.t+'</button>').join('');b.style.display='flex';
 b.querySelectorAll('button').forEach(k=>k.onclick=()=>{b.style.display='none';const q=o[k.dataset.i];line('P',0,q.t,q.f)})}
window.G={gameover,reset,line,pick,S,P,B,GY,W,save,say,flicker,panel,txt,stick,door,room,scn:()=>scn,sit(){P.sit=3},
 ask(h,o){$('card').innerHTML=h+o.map((b,i)=>'<button class=ch data-i='+i+'>'+b.t+'</button>').join('');$('panel').style.display='flex';
  $('card').querySelectorAll('.ch').forEach(b=>b.onclick=()=>{$('panel').style.display='none';const f=o[b.dataset.i].f;f&&f()})},
 go(n,x){flicker(500);sc=cfg.scenes[n];scn=n;P.x=x;B.x=x-40;K.l=K.r=0},
 start(o){cfg=o;sc=o.scenes[o.start];scn=o.start;P.x=o.x;P.lock=!!o.lock;if(S.msg){say(S.msg,5);S.msg=''}requestAnimationFrame(loop)}};
})();
 
