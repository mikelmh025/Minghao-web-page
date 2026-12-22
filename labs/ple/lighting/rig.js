'use strict';
const el=id=>document.getElementById(id);
const initial=takes.before;
const baseline=sweep(initial);
const names={before:'初拍',good:'Good',fixed:'Fixed',custom:'当前'};
const start=Object.hasOwn(takes,location.hash.slice(1))?location.hash.slice(1):document.body.dataset.start;
let active=start;
el('split').checked=start==='fixed';
let pos={...takes[start]},index=53,limit=1,results,peakIndex,saved=null;
let running=false,startTime=0,update=0,dirty=true;
const screenCtx=el('shot').getContext('2d',{alpha:false});
function layer(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d',{willReadFrequently:true});
}
const panel=layer(W,H),lightImage=panel.createImageData(W,H);
const fill=layer(W/2,H/2),fillImage=fill.createImageData(W/2,H/2);
let mapData,lastFrame=-1;
const bank=new Map();
function preload(n){
 if(bank.has(n))return bank.get(n);
 const entry={ready:false};
 bank.set(n,entry);
 const make=src=>{const im=new Image();im.src=src;return im};
 entry.photo=make(frames[n][0]);entry.light=make(frames[n][1]);
 Promise.all([entry.photo.decode(),entry.light.decode()]).then(()=>{
  entry.ready=true;if(index===n)schedule();
 }).catch(()=>el('loading').textContent='无法读取画面，请在浏览器中重新打开文件。');
 // Keep decoded photos in a moving window on small devices.
 if(bank.size>28){
  for(const i of bank.keys())if((i-index+96)%96>17&&(i-index+96)%96<91)bank.delete(i);
 }
 return entry;
}
function relight(entry,position){
 if(lastFrame!==index){
  fill.drawImage(entry.light,0,0);
  mapData=fill.getImageData(0,0,W/2,H/2).data;
  lastFrame=index;
 }
 const {x,z,h}=position,L=clamp(-x/z/1.51,0,1),R=clamp(x/z/.634,0,1),C=1-L-R;
 const gain=Math.min(.26,4.1/(x*x+z*z+(h-1.2)**2*2));
 const out=fillImage.data;
 for(let i=0;i<out.length;i+=4){
  const val=(mapData[i]*L+mapData[i+1]*C+mapData[i+2]*R)*gain;
  out[i]=val;out[i+1]=val*.58;out[i+2]=val*.47;out[i+3]=255;
 }
 fill.putImageData(fillImage,0,0);
 screenCtx.globalCompositeOperation='screen';
 screenCtx.drawImage(fill.canvas,0,0,W,H);
 screenCtx.globalCompositeOperation='source-over';
}
const pad=n=>String(n).padStart(2,'0');
const pct=n=>n===0?'0%':n<.01?'<0.01%':n.toFixed(2)+'%';
const frame=n=>'F'+pad(n);
function render(entry,position){
 screenCtx.drawImage(entry.photo,0,0);
 relight(entry,position);
 const hits=project(index,position,lightImage);
 if(hits.m+hits.t){
  panel.putImageData(lightImage,0,0);
  screenCtx.filter='blur('+(.6+(1-cameras[index].pull)*2.4)+'px)';
  screenCtx.drawImage(panel.canvas,0,0);
  screenCtx.filter='none';
 }
 return hits;
}
// Draw on the final composite. Clamp to each visible crop so the clean side stays clean.
function outline(hits,offset,width,badge){
 let corner=false;
 if(el('mark').checked){
  screenCtx.save();
  const pad=8,margin=4;
  screenCtx.lineJoin='round';
  for(const b of hits.boxes){
   if(b.left>=width)continue;
   const l=Math.max(margin,b.left-pad),r=Math.min(width-margin,b.right+1+pad);
   const t=Math.max(margin,b.top-pad),u=Math.min(H-margin,b.bottom+1+pad);
   if(t<68&&l<220)corner=true;
   const rect=[offset+l,t,r-l,u-t];
   screenCtx.lineWidth=6;
   screenCtx.strokeStyle='rgba(40,0,0,.55)';
   screenCtx.strokeRect(...rect);
   screenCtx.lineWidth=4;
   screenCtx.strokeStyle='#ff3038';
   screenCtx.strokeRect(...rect);
  }
  screenCtx.restore();
 }
 badge.classList.toggle('away',corner);
}
const currentCrop=layer(W/2,H);
function draw(){
 const entry=preload(index);
 if(!entry.ready)return;
 el('loading').hidden=true;
 const split=el('split').checked;
 el('viewer').classList.toggle('split',split);
 const hits=render(entry,pos);
 if(split){
  currentCrop.drawImage(screenCtx.canvas,0,0,W/2,H,0,0,W/2,H);
  const original=render(entry,initial);
  screenCtx.drawImage(currentCrop.canvas,W/2,0);
  outline(original,0,W/2,el('leftBadge'));
  el('leftBadge').textContent='初拍 · '+pct(baseline[index].p);
 }
 outline(hits,split?W/2:0,split?W/2:W,el('frameBadge'));
 const r=results[index],area=hits.m?(hits.t?'镜子 + 桌面':'镜子'):(hits.t?'桌面':'');
 el('where').textContent=(split?names[active]+' · ':'')+(area?(split?'':area+' · ')+pct(r.p||hits.p):'未见灯具');
 el('frameBadge').style.setProperty('--state',r.p>=limit?'var(--hot)':area?'#e5cc90':'var(--pass)');
 el('tc').textContent='00:00:'+pad(Math.floor(index/24))+':'+pad(index%24);
 el('counter').textContent=frame(index)+' / 95';
 el('cursor').style.left=(index+.5)/96*100+'%';
 el('seek').value=index;
 const c=cameras[index];
 el('cam').setAttribute('transform','translate('+mapPoint(c)+') rotate('+(-Math.atan2(c.x,c.z)*180/Math.PI)+')');
 for(let n=1;n<=9;n++)preload((index+n)%96);
}
const mapPoint=o=>[284+o.x*24,62+o.z*24].join(' ');
el('track').setAttribute('d','M'+cameras.map(mapPoint).join(' L'));
const bars=Array.from({length:96},()=>el('bars').appendChild(document.createElement('i')));
const historyBars=baseline.map(({p})=>{
 const b=el('history').appendChild(document.createElement('i'));
 if(p>0)b.style.height=Math.min(100,8+p*8)+'%';
 return b;
});
function analyze(){
 results=sweep(pos);peakIndex=0;
 let count=0,spans=[];
 results.forEach(({p},i)=>{
  if(p>results[peakIndex].p)peakIndex=i;
  bars[i].style.height=Math.min(100,8+p*8)+'%';
  bars[i].className=p>=limit?'bad':'';
  if(p>=limit){
   count++;
   if(!i||results[i-1].p<limit)spans.push([i,i]);
   else spans[spans.length-1][1]=i;
  }
 });
 el('status').textContent=count?count+' / 96 帧穿帮':'96 帧均低于阈值';
 el('status').style.setProperty('--state',count?'var(--hot)':'var(--pass)');
 const peak=results[peakIndex].p;
 el('peak').textContent=peak?'峰值 '+pct(peak)+' · '+frame(peakIndex)+' ↗':'峰值 0%';
 el('peak').disabled=!peak;
 el('history').hidden=active==='before';
 const ranges=el('ranges');
 ranges.textContent=count?'跳至穿帮段':peak?'仍有微小反光，可点击峰值检查。':'全程未检出灯具反光。';
 for(const [a,b] of spans){
  const btn=document.createElement('button');
  btn.textContent=frame(a)+(b>a?'–'+frame(b):'');btn.onclick=()=>seek(a);ranges.appendChild(btn);
 }
 if(active!=='before'){
  const btn=document.createElement('button');
  btn.id='originalPeak';btn.textContent='初拍峰值 F53 · 对照';
  btn.onclick=()=>{el('split').checked=true;seek(53)};
  ranges.appendChild(btn);
 }
}
function schedule(changed=false){
 dirty=dirty||changed;
 if(!update)update=requestAnimationFrame(()=>{
  update=0;if(dirty){analyze();dirty=false}draw();
 });
}
function sync(){
 active=Object.keys(takes).find(k=>['x','z','h'].every(d=>pos[d]===takes[k][d]))||'custom';
 el('splitLabel').textContent=active==='before'?'对照修复版':'同帧对照';
 if(active==='before')el('split').checked=false;
 for(const key of Object.keys(takes))el(key).setAttribute('aria-pressed',active===key);
 const shift=Math.hypot(pos.x-initial.x,pos.z-initial.z);
 el('route').style.display=shift>2.4?'':'none';
 el('shift').setAttribute('d','M175 143L'+mapPoint(pos));
 el('note').textContent=({
  before:'初拍 · 注意镜子里的灯面和桌上的第二重倒影。',
  good:'Good · 右前方补光，灯心升至 2.70 米。',
  fixed:'Fixed · 仅向左移 5.26 米，高度与前后距离不变。',
  custom:'自调 · 距初拍平面位置 '+shift.toFixed(2)+' 米，灯心高度 '+pos.h.toFixed(2)+' 米。'
 })[active];
 for(const k of ['x','z','h']){
  const slider=el(k);
  slider.value=pos[k];
  slider.style.setProperty('--pct',(pos[k]-slider.min)/(slider.max-slider.min)*100+'%');
  slider.previousElementSibling.textContent=pos[k].toFixed(2)+' m';
 }
 el('lamp').setAttribute('transform','translate('+mapPoint(pos)+')');
 const x=284+pos.x*24,y=62+pos.z*24;
 el('lightBeam').setAttribute('d','M'+(x-22)+' '+y+' h44 L'+(x+86)+' 35 H'+(x-86)+' Z');
 if(saved){
  el('swap').disabled=false;
  el('memory').textContent='已记住  '+[saved.x,saved.z,saved.h].map(v=>v.toFixed(2)).join('  /  ')+' m';
 }
 schedule(true);
}
for(const k of ['x','z','h'])el(k).oninput=()=>{pos[k]=+el(k).value;sync()};
const map=el('map');
let drag=null;
function locate(e){
 const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
 return {x:(point.x-284)/24,z:(point.y-62)/24};
}
function move(e){
 if(!drag||e.pointerId!==drag.id)return;
 const p=locate(e);
 pos.x=+clamp(p.x-drag.dx,-10.5,2.5).toFixed(2);
 pos.z=+clamp(p.z-drag.dz,3.25,5.45).toFixed(2);
 sync();
}
map.onpointerdown=e=>{
 if(drag||e.button!==0)return;
 const p=locate(e),grab=el('lamp').contains(e.target);
 if(!grab&&(p.z<3.08||p.z>5.62||p.x<-10.7||p.x>2.7))return;
 drag={id:e.pointerId,dx:grab?p.x-pos.x:0,dz:grab?p.z-pos.z:0};
 map.setPointerCapture(e.pointerId);map.classList.add('drag');move(e);
};
map.onpointermove=move;
map.onlostpointercapture=()=>{drag=null;map.classList.remove('drag')};
el('save').onclick=()=>{saved={...pos};sync()};
el('swap').onclick=()=>{if(saved){[pos,saved]=[saved,pos];sync()}};
el('try').onclick=()=>{el('split').checked=false;seek(53);pos={x:-7.5,z:3.9,h:2.33};sync()};
for(const key of Object.keys(takes)){
 el(key).onclick=()=>{
  if(key==='before')el('split').checked=false;
  pos={...takes[key]};sync();
 };
}
el('reset').onclick=el('before').onclick;
el('split').onchange=()=>{
 if(el('split').checked&&active==='before'){pos={...takes.fixed};sync()}
 else schedule();
};
el('normal').onclick=()=>threshold(1);
el('strict').onclick=()=>threshold(.03);
function threshold(v){
 limit=v;
 el('normal').setAttribute('aria-pressed',v===1);
 el('strict').setAttribute('aria-pressed',v!==1);
 schedule(true);
}
el('mark').onchange=()=>schedule();
let tickId;
function setRun(value){
 cancelAnimationFrame(tickId);running=value;
 el('playIcon').setAttribute('d',value?'M4 3H8V17H4ZM12 3H16V17H12Z':'M5 2L18 10 5 18Z');
 if(value){
  startTime=performance.now()-index*1000/24;
  tickId=requestAnimationFrame(tick);
 }
}
function tick(time){
 if(!running)return;
 const n=Math.floor((time-startTime)*.024);
 if(n>=96){
  if(!el('loop').checked){seek(95);return}
  index=0;startTime=time;schedule();
  tickId=requestAnimationFrame(tick);return;
 }
 if(n>index){
  if(preload(n).ready){index=n;schedule()}
  else startTime=time-(index+1)*1000/24;
 }
 tickId=requestAnimationFrame(tick);
}
function seek(n){
 setRun(false);index=clamp(n,0,95);schedule();
}
function toggle(){
 if(!running&&index===95)seek(0);
 setRun(!running);
}
el('shot').onclick=el('play').onclick=toggle;
el('replay').onclick=()=>{seek(0);setRun(true)};
el('prev').onclick=()=>seek(index-1);
el('next').onclick=()=>seek(index+1);
el('peak').onclick=()=>seek(peakIndex);
el('seek').oninput=e=>seek(+e.target.value);
document.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'&&!e.target.closest('button,summary,input[type="checkbox"]')){
  e.preventDefault();if(!e.repeat)toggle();
 }
 if(e.target.matches('input[type=range]'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(index+(e.key==='ArrowRight'?1:-1))}
};
document.onvisibilitychange=()=>{if(document.hidden)setRun(false)};
sync();
