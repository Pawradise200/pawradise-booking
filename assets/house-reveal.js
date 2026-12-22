/* ════════════════════════════════════════════════════════════════
   House 揭曉（攪珠箱）— 學生專屬頁用  [2026-12-22 Erica 批]
   · 每個帳戶（同一電話）揭曉一次；同一家庭嘅狗狗同一個 House，一次過揭曉
   · 結果唔會喺揭曉前落瀏覽器：開始玩先向後台攞（house_reveal done:false）
   · 翻開卡片嗰刻先記錄「已揭曉」（done:true）；中途離開可以再玩
   用法：HouseReveal.open({ names, card, reveal(done)→Promise<House>, avatar()→Promise<dataURL|''>, onDone(house) })
         HouseReveal.view({ names, house, avatar })
   ════════════════════════════════════════════════════════════════ */
(function(){
const B=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
const root=document.createElement('div');root.id='hg';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','House 揭曉');
root.innerHTML=`<div class="stage" id="stage"><button id="x" aria-label="關閉">×</button>
<section class="scene" id="s3"><div class="top"><h2 id="dh"></h2><span class="en" id="de"></span><p id="dp"></p></div>
<div class="dr" id="dr"><canvas id="ball" width="448" height="448"></canvas><div class="slot" id="slot"></div><div class="base"><img src="${B}wordmark-cream.svg" alt="Pawradise"></div><div class="chu"></div>
<button class="crk" id="crk" aria-label="按住攪動"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="35" fill="#fff" fill-opacity=".01"/><g id="arm"><path d="M38 38V12" stroke="#1F3552" stroke-width="10" stroke-linecap="round"/><circle cx="38" cy="10" r="12" fill="#F4B860" stroke="#1F3552" stroke-width="3"/></g><circle cx="38" cy="38" r="10" fill="#F4B860" stroke="#1F3552" stroke-width="3"/></svg></button></div>
<div class="bar" id="bar"><i></i></div><img class="mas" src="${B}dachshund-play.svg" alt="邀請玩耍的臘腸狗">
<div class="sid idle" id="sid" role="button" tabindex="0" aria-label="把狗狗證放入攪珠箱"></div>
<div class="pick" id="pick"><button class="hc" id="hc" aria-label="翻開卡片"><div class="bk"><span><img src="${B}pawradise-crest.png" alt=""></span></div><div class="fr"><img id="ci" alt=""><span class="z">歡迎 <span class="nm"></span> 加入</span><span class="en">Welcome to</span><span class="e" id="cn"></span><small id="cb"></small><small class="why">由導師按牠的性格和同學組合安排</small></div></button><div class="say">按一下卡片，翻開看看</div><div class="bt"><button id="sh2">製作分享圖</button><button id="ag2">完成</button></div></div></section>

<div class="shr" id="shr"><img id="pic" alt="分享圖"><span>長按圖片，儲存到相簿</span><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button id="sv">分享／儲存</button><button id="add">換另一張相片</button><button id="cls" style="background:rgba(255,255,255,.2);color:#fff">關閉</button></div><input id="ph" type="file" accept="image/*" hidden></div>
</div>`;
document.body.appendChild(root);
const $=i=>root.querySelector('#'+i),HS=[
 ['otter','Otter','#AE6151','願你在這裡找到最好的玩伴。'],
 ['dolphin','Dolphin','#5B799D','願你每天都帶着好奇心上學。'],
 ['seagull','Seagull','#6B7B66','願你自在探索，越飛越遠。'],
 ['penguin','Penguin','#1F3552','願你和同學一起，一步一步向前。']];
let h=-1,run=0,tm=[],names=[],O=null,finished=false,lastFocus=null;
const nm=()=>names.join(names.length>2?'、':' 和 ');
const cv=$('ball'),cx=cv.getContext('2d'),CR=212,sid=$('sid');let P=[],spin=0,hold=false,prog=0,step=0,ang=0,raf=0,home=0,shake=0;
const mk=(c,t,k)=>({k,x:(Math.random()-.5)*240,y:60+Math.random()*90,vx:0,vy:0,a:Math.random()*6,w:0,c,t,r:t?31:30});
function dreset(){cancelAnimationFrame(raf);P=[];for(let i=0;i<16;i++)P.push(mk(HS[i%4][2],0,i%4));spin=0;hold=false;prog=0;step=0;
 $('dh').textContent=names.length>1?'放入 '+names.length+' 張狗狗證':nm().length>9?'放入牠的狗狗證':'放入 '+nm()+' 的狗狗證';$('dr').style.visibility='';$('de').textContent='Drop the student card into the drum';$('dp').textContent='拖上去，或者按一下狗狗證';$('bar').style.opacity=0;$('bar').firstChild.style.width=0;$('crk').classList.remove('on');$('dr').classList.remove('pop');$('pick').className='pick';
 
 sid.style.display='';sid.className='sid idle';home=$('stage').clientHeight-sid.offsetWidth*.704-14;sid.style.transform=`translate(76px,${home}px)`;loop()}
function loop(){raf=requestAnimationFrame(loop);
 if(hold&&step===2){spin=Math.min(spin+.0016,.062);prog=Math.min(prog+spin*.125,h<0?.92:9);$('bar').firstChild.style.width=Math.min(prog*100,100)+'%';if(prog>=1)eject()}else spin*=.975;
 ang+=spin;$('arm').setAttribute('transform',`rotate(${ang*57.3*1.6} 38 38)`);
 for(const p of P){p.vy+=.9;const d=Math.hypot(p.x,p.y)||1;if(spin>.004&&d>CR*.42){p.vx+=(-p.y*spin-p.vx)*.13;p.vy+=(p.x*spin-p.vy)*.13;if(Math.random()<spin*.5){p.vx+=(Math.random()-.5)*16;p.vy-=6+Math.random()*16}}
  p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.w;p.w=p.w*.96+p.vx*.0016}
 for(let n=0;n<3;n++){for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=a.r+b.r-d;if(m>0){const u=dx/d,v=dy/d;a.x-=u*m/2;a.y-=v*m/2;b.x+=u*m/2;b.y+=v*m/2;const k=((b.vx-a.vx)*u+(b.vy-a.vy)*v)*.4;if(k<0){a.vx+=k*u;a.vy+=k*v;b.vx-=k*u;b.vy-=k*v}}}
  for(const p of P){const d=Math.hypot(p.x,p.y),l=CR-p.r;if(d>l){const u=p.x/d,v=p.y/d,k=p.vx*u+p.vy*v;p.x=u*l;p.y=v*l;if(k>0){p.vx-=1.45*k*u;p.vy-=1.45*k*v}}}}
 cx.setTransform(1,0,0,1,224,224);cx.clearRect(-224,-224,448,448);cx.beginPath();cx.arc(0,0,CR,0,7);cx.fillStyle='rgba(255,255,255,.72)';cx.fill();
 cx.save();cx.clip();cx.rotate(ang);cx.strokeStyle='rgba(31,53,82,.12)';cx.lineWidth=7;for(let i=0;i<4;i++){cx.beginPath();cx.moveTo(-CR,0);cx.lineTo(CR,0);cx.stroke();cx.rotate(Math.PI/4)}cx.restore();
 for(const p of P){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);if(p.t){cx.fillStyle='#FFFDF8';cx.strokeStyle='#1F3552';cx.lineWidth=4;cx.beginPath();cx.roundRect(-46,-32,92,64,9);cx.fill();cx.stroke();cx.fillStyle='#1F3552';cx.fillRect(-36,-22,26,36);cx.fillRect(-2,-20,38,8);cx.fillStyle='#C9B78F';cx.fillRect(-2,-4,38,6);cx.fillRect(-2,8,26,6)}
  else{cx.fillStyle=p.c;cx.beginPath();cx.arc(0,0,p.r,0,7);cx.fill();cx.strokeStyle='#F4B860';cx.lineWidth=3.5;cx.stroke();}cx.restore()}
 cx.strokeStyle='#F4B860';cx.lineWidth=11;cx.beginPath();cx.arc(0,0,CR+4,0,7);cx.stroke();cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=9;cx.lineCap='round';cx.beginPath();cx.arc(0,0,CR-22,3.5,4.35);cx.stroke()}
function insert(){if(step)return;step=1;const s=$('stage').getBoundingClientRect(),o=$('slot').getBoundingClientRect(),x=o.left+o.width/2-s.left-s.width/2,y=o.top-s.top;
 const H=sid.offsetWidth*.704;sid.className='sid';sid.style.transition='transform .5s ease-in-out,clip-path .45s';sid.style.transform=`translate(${x}px,${y-H*.74}px) scale(.48)`;
 wait(()=>{sid.style.transition='transform .5s ease-in,clip-path .5s ease-in';sid.style.clipPath='inset(0 0 100% 0)';sid.style.transform=`translate(${x}px,${y-H*.26}px) scale(.48)`},560);
 wait(()=>{sid.style.display='none';sid.style.clipPath=sid.style.transition='';names.forEach((_,i)=>{const c=mk('',1);c.x=i*8;c.y=-150+i*12;c.vy=4;P.push(c)});step=2;$('dh').textContent='按住手柄，攪一攪';$('de').textContent='Press and hold the handle';$('dp').textContent='導師的選擇就在箱內';$('bar').style.opacity=1;$('crk').classList.add('on')},1080)}
function eject(){step=3;hold=false;$('crk').classList.remove('on');$('dh').textContent='出來了！';$('de').textContent='';$('dp').textContent='';$('bar').style.opacity=0;$('dr').classList.add('pop');wait(()=>$('pick').classList.add('on'),850)}
function flip(){if(step!==3||!$('pick').classList.contains('on')||$('pick').classList.contains('flip'))return;$('pick').classList.add('flip');$('x').style.display='none';commit();wait(()=>confetti($('pick')),350)}
let g0=null;sid.onpointerdown=e=>{if(step)return;g0={x:e.clientX,y:e.clientY,m:0};sid.setPointerCapture(e.pointerId);sid.className='sid'};
sid.onpointermove=e=>{if(!g0||step)return;const x=e.clientX-g0.x,y=e.clientY-g0.y;g0.m=Math.max(g0.m,Math.hypot(x,y));g0.dy=y;sid.style.transform=`translate(${76+x}px,${home+y}px) scale(${Math.max(.6,1+y/700)})`;$('slot').classList.toggle('hot',y<-150)};
sid.onpointerup=sid.onpointercancel=e=>{if(!g0||step)return;const g=g0;g0=null;$('slot').classList.remove('hot');if(g.m<8||g.dy<-130)insert();else{sid.className='sid back idle';sid.style.transform=`translate(76px,${home}px)`}};
sid.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();insert()}};
const ck=$('crk');ck.onpointerdown=e=>{if(step===2){hold=true;ck.setPointerCapture(e.pointerId)}};ck.onpointerup=ck.onpointercancel=()=>hold=false;ck.oncontextmenu=e=>e.preventDefault();
ck.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(step===2)hold=true}};ck.onkeyup=ck.onblur=()=>hold=false;
const wait=(f,ms)=>{const r=run;tm.push(setTimeout(()=>r===run&&f(),ms))};
function confetti(r){
 for(let i=0;i<34;i++){const c=document.createElement('span');c.className='cf';c.style.cssText=`left:${Math.random()*100}%;background:${['#F4B860','#FFFDF9','#1F3552'][i%3]};--x:${Math.random()*90-45}px;animation-delay:${(.3+Math.random()*.9).toFixed(2)}s`;r.append(c)}
}
const draw=async p=>{const x=HS[h];await document.fonts.ready;const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d');
 g.fillStyle=x[2];g.fillRect(0,0,1080,1920);g.strokeStyle='#F4B860';g.lineWidth=6;g.beginPath();g.roundRect(50,50,980,1820,70);g.stroke();g.lineWidth=2;g.beginPath();g.roundRect(72,72,936,1776,54);g.stroke();
 g.textAlign='center';g.fillStyle='#fff';g.font='600 40px Cinzel';g.fillText('PAWRADISE ACADEMY',540,330);
 if(p){const z=Math.min(p.width,p.height);g.save();g.beginPath();g.arc(540,745,325,0,7);g.clip();g.drawImage(p,(p.width-z)/2,(p.height-z)/2,z,z,215,420,650,650);g.restore();g.lineWidth=10;g.beginPath();g.arc(540,745,325,0,7);g.stroke();g.fillStyle=x[2];g.beginPath();g.arc(790,985,120,0,7);g.fill();g.lineWidth=6;g.stroke();g.drawImage($('ci'),700,895,180,180)}
 else g.drawImage($('ci'),190,400,700,700);
 g.fillStyle='#fff';
 const fit=(t,f,m,s)=>{do g.font=f.replace('#',s);while(g.measureText(t).width>m&&(s-=4)>30)};
 fit(nm(),'600 #px Cinzel,"Noto Serif HK",serif',860,130);g.fillText(nm(),540,1260);
 g.font='600 54px "Noto Serif HK",serif';g.fillText('正式加入',540,1370);fit(x[1].toUpperCase()+' HOUSE','600 #px Cinzel',860,100);g.fillText(x[1].toUpperCase()+' HOUSE',540,1500);
 g.fillStyle='#fff';g.font='500 38px "Noto Sans HK",sans-serif';g.fillText(x[3],540,1600);
 $('pic').src=c.toDataURL('image/jpeg',.92);$('add').textContent=p?'換另一張相片':'加入狗狗相片';$('shr').className='shr on'};


function setHouse(n){h=HS.findIndex(x=>x[1]===n);if(h<0)return false;const x=HS[h];$('hc').style.setProperty('--c',x[2]);$('ci').src=B+'house-'+x[0]+'.webp';$('cn').textContent=x[1]+' House';$('cb').textContent=x[3];root.querySelectorAll('.nm').forEach(e=>e.textContent=nm());return true}
function clear(){run++;tm.forEach(clearTimeout);tm=[];hold=false;root.querySelectorAll('.cf').forEach(e=>e.remove());$('shr').className='shr'}
function show(o){O=o;names=o.names;finished=false;clear();lastFocus=document.activeElement;root.className='on';document.documentElement.style.overflow='hidden'}
function load(){const r=run;Promise.resolve().then(()=>O.reveal(false)).then(n=>{if(r!==run)return;if(!setHouse(n))throw 0}).catch(()=>{if(r!==run)return;clear();cancelAnimationFrame(raf);sid.style.display='none';step=9;$('dr').style.visibility='hidden';$('crk').classList.remove('on');$('bar').style.opacity=0;$('dh').textContent='暫時未能連線';$('de').textContent='Please try again';$('dp').innerHTML='<span class="err">House 結果仍然保留，請稍後再試。<br><button type="button">再試一次</button></span>';$('dp').querySelector('button').onclick=()=>open(O)})}
function open(o){show(o);h=-1;const c=o.card.cloneNode(true);c.querySelectorAll('.pp-hs').forEach(e=>e.remove());c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));sid.replaceChildren(c);
 if(names.length>1){const b=document.createElement('div');b.style.cssText='position:absolute;inset:0;border-radius:10px;background:#FFFDF9;border:1px solid #1F3552;transform:translate(7px,-7px);z-index:-1';sid.append(b)}
 $('x').style.display='';dreset();load();$('x').focus({preventScroll:true})}
function view(o){show(o);if(!setHouse(o.house))return close();finished=true;cancelAnimationFrame(raf);step=3;sid.style.display='none';$('dh').textContent=$('de').textContent=$('dp').textContent='';$('x').style.display='none';$('pick').className='pick on flip'}
function commit(){finished=true;const o=O,n=HS[h][1];const go=k=>Promise.resolve().then(()=>o.reveal(true)).catch(()=>{if(k)setTimeout(()=>go(k-1),2500)});go(4);o.onDone&&o.onDone(n)}
function close(){const o=O;clear();cancelAnimationFrame(raf);root.className='';document.documentElement.style.overflow='';if(o&&o.onClose)o.onClose(finished);if(lastFocus&&document.contains(lastFocus))lastFocus.focus({preventScroll:true})}
$('x').onclick=$('ag2').onclick=close;$('hc').onclick=flip;$('cls').onclick=()=>$('shr').className='shr';
const img=async src=>{const i=new Image;i.src=src;await i.decode();return i};
$('sh2').onclick=async()=>{const b=$('sh2');b.disabled=true;b.textContent='製作中⋯⋯';try{let p=null;try{const u=O.avatar?await O.avatar():'';if(u)p=await img(u)}catch(e){}await draw(p)}catch(e){}b.disabled=false;b.textContent='製作分享圖'};
$('add').onclick=()=>$('ph').click();
$('ph').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await draw(await img(URL.createObjectURL(f)))}catch(x){$('add').textContent='讀不到，請換一張'}};
$('sv').onclick=async()=>{const u=$('pic').src,bin=atob(u.split(',')[1]),a=new Uint8Array(bin.length);for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i);const f=new File([a],'Pawradise-'+HS[h][1]+'-House.jpg',{type:'image/jpeg'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
 const l=document.createElement('a');l.href=URL.createObjectURL(f);l.download=f.name;document.body.appendChild(l);l.click();l.remove()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.className==='on')close()});
window.HouseReveal={open:open,view:view};
})();
