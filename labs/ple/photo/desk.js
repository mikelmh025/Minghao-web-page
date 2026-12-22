'use strict';
const $=s=>document.getElementById(s);
const pictures=['first.webp','retake.webp','checked.webp'];
pictures.forEach((pic,i)=>document.documentElement.style.setProperty('--pic'+i,'url('+pic+')'));
const locations=[[122,150],[272,205],[403,162],[575,215],[745,176],[905,216],[1045,174],[1206,206],[1364,177],[1553,160],[109,510],[270,480],[443,510],[604,495],[774,515],[944,500],[1112,505],[1275,490],[1434,510],[1591,499]];
const coords=(i,p)=>i===9&&p===2?[1554,201]:locations[i];
const names=['初拍','原位补拍','换人补拍'];
const scenarios=[
 {first:0,guest:true,info:'领队忙着清点器材，刚才有人进出后排。报名表上有 20 人。',reply:'后排最右边的红衣男士是场馆工作人员。应到的绿外套老师刚回来，我可以请她换进去。'},
 {first:0,guest:false,info:'另一场活动，同一张初片。领队刚按站位逐一核对，确认这 20 人全部在册。',reply:'已再核过一遍，红外套也是学员。20 人全在。'},
 {first:1,guest:false,info:'最后一场，领队已经核完名单，人员没有变动。检查这次快门有没有拍清所有人。',reply:'点名确认，20 人都在原位，没人误入。'}
];
let round=0,face=0,asked=false,taken=null,pick=0,final=null,used=0,compare=location.hash==='#compare',sample=1,boxes=true,highlight=false;
let scores=[];
const cfg=()=>scenarios[round],num=i=>String(i).padStart(2,'0');
const seat=i=>(i<10?'后排':'前排')+' · 左起第 '+(i%10+1)+' 位';
function metric(c,p,t){
 const outsider=Number(c.guest&&p!==2),blink=Number(p===0);
 return {valid:20-outsider-blink,outsider,blink,time:t};
}
const target=c=>c.guest?2:1;
const optimal=c=>c.guest?10:c.first===1?0:4;
function pic(){return compare?sample:pick}
function crop(el,i,p,wide=false){
 const [x,y]=coords(i,p),w=wide?210:161,h=w*el.clientHeight/Math.max(1,el.clientWidth);
 el.style.backgroundImage='var(--pic'+p+')';
 el.style.backgroundSize=1672/w*100+'% auto';
 el.style.backgroundPosition=(x-w/2)/(1672-w)*100+'% '+(y-h/2)/(941-h)*100+'%';
}
function panelPic(){
 const p=pic();
 if($('photo').dataset.pic!==String(p)){$('photo').src=pictures[p];$('photo').dataset.pic=p}
 $('filename').textContent='DSC_0'+(731+p)+'　/　'+(compare?names[p]:p===cfg().first?'初拍':p===2?'换人补拍':'原位补拍');
 $('indicator').textContent='20 张脸　·　2 排';
 const marked=compare||final!==null;
 $('boxes').hidden=!marked;$('boxes').textContent=boxes?'隐藏标注':'显示标注';
 const targetAt=compare||cfg().guest;
 for(let i=0;i<20;i++){
  const [x,y]=coords(i,p),node=$('f'+i);
  node.style.left=x/16.72+'%';node.style.top=y/9.41+'%';
  node.style.width='7.7%';node.style.height='15.3%';
  let mark='',text='';
  if(boxes&&marked){
   if(i===14){mark=p===0?'bad':'good';text=p===0?'闭眼':'睁眼'}
   if(i===9&&targetAt){mark=p===2?'good':'bad';text=p===2?'应到':'误入'}
  }
  node.className='select '+(mark||(highlight&&face===i?'focus':''));
  node.innerHTML=text?'<span>'+text+'</span>':'';
  $('t'+i).dataset.on=face===i;crop($('t'+i),i,p);
 }
 if($('loupe')){
  crop($('loupe'),face,p);$('spot').textContent=seat(face);
  $('faceid').textContent='NO. '+num(face+1)+' / 20';
 }
 document.querySelectorAll('[data-zoom]').forEach(el=>crop(el,+el.dataset.zoom,+el.dataset.img,true));
}
function inspect(i){
 face=(i+20)%20;highlight=true;
 panelPic();
 if(innerWidth<861&&$('loupe'))$('loupe').scrollIntoView({block:'nearest'});
}
function topLine(){return '<div class="row"><span class="eyebrow">SCENE　0'+(round+1)+' / 03</span><span class="clock">剩 '+num(10-used)+' 秒</span></div>'}
const loupe=()=>'<div class="loupe"><div class="zoom" id="loupe"></div><div><p id="faceid"></p><b id="spot"></b><div><button id="back" aria-label="上一人">←</button><button id="forward" aria-label="下一人">→</button></div></div></div>';
const button=(id,name,desc,t)=>'<button class="pick" id="'+id+'"><div><b>'+name+'</b><small>'+desc+'</small></div><i>'+t+' s</i></button>';
const modes=(opts,v)=>'<div class="modes">'+opts.map(([id,t])=>'<button data-switch="'+id+'" aria-pressed="'+(id===v)+'">'+t+'</button>').join('')+'</div>';
function stats(o){return '<div class="line">应到且拍清<b>'+o.valid+' / 20</b></div><div class="line">误入镜<b>'+o.outsider+' 人</b></div><div class="line">闭眼<b>'+o.blink+' 人</b></div><div class="line">用时<b>'+o.time+' 秒</b></div>'}
function compareScreen(){
 const det=(i,p,t)=>'<div class="detail"><div class="closeup" data-zoom="'+i+'" data-img="'+p+'"></div><small>'+t+'</small></div>';
 return '<div class="eyebrow">BAD / GOOD　·　第一场</div><h2>人头数对了，名单对吗？</h2><p>三张照片都有 20 张脸。只提醒睁眼，仍然漏了一位应到者。</p>'+modes([[0,'初拍'],[1,'只补拍'],[2,'先核名单']],sample)+
 '<b>前排左五 · 眼睛</b><div class="pair">'+det(14,0,'初拍 · 闭眼')+det(14,1,'补拍 · 睁眼')+'</div><b>后排最右 · 名单</b><div class="pair">'+det(9,1,'工作人员误入')+det(9,2,'应到老师归队')+'</div>'+
 loupe()+'<div class="line"><b>'+names[sample]+'</b><strong class="'+(sample===2?'pos':'neg')+'">拍清 '+metric(scenarios[0],sample,0).valid+' / 20 人</strong></div><button class="main" id="return">返回现场 →</button>';
}
function feedback(){
 const c=cfg(),v=final.m,ok=final.ok;
 const why=v.outsider?'后排最右边是误入的工作人员。站满 20 个位置，仍然缺了绿外套老师。':v.blink?'前排左起第五位闭眼了，提醒后再拍一次可以补救。':ok?'全部应到者都拍清了，没有多花时间。':'这张可以交付。已知名单无误，少一次动作可以省下 '+(used-optimal(c))+' 秒。';
 return '<div class="eyebrow">复盘　/　0'+(round+1)+'</div><h2 class="'+(ok?'pos':'neg')+'">'+(ok?'交付通过':v.valid<20?'漏拍了 '+(20-v.valid)+' 位':'照片合格，用时可缩短')+'</h2><p>'+why+(v.blink&&v.outsider?'前排左五也闭了眼。':'')+'</p>'+modes([[final.pic,'我的交片'],[target(c),'参考方案']].filter((e,i,a)=>!i||e[0]!==a[0]),pick)+
 stats(pick===final.pic?v:metric(c,pick,optimal(c)))+loupe()+
 '<p class="note">本场最短合格用时 '+optimal(c)+' 秒。'+(round===2?'三场中有 '+scores.filter(Boolean).length+' 场以最短时间拍清全员。':'')+'</p><button id="next" class="main">'+(round===2?'重新开始':'下一场 →')+'</button>';
}
function render(){
 const c=cfg();
 $('title').textContent=compare?'同一组合影，三个结果':'散场前，只有十秒';
 $('intro').textContent=compare?'红框标出问题，绿框标出修正。点选任一张检查整组。':'优先拍清所有应到者，其次减少误入，条件相同时用时越短越好。';
 $('mode').textContent=compare?'返回现场':'Bad / Good 对照';
 let html;
 if(compare)html=compareScreen();
 else if(final)html=feedback();
 else if(taken!==null){
  html=topLine()+'<h2>最后交哪一张？</h2><p>补拍机会已用完。可以保留原片，切换后再检查。</p>'+modes([[c.first,'初拍'],[taken,'补拍']],pick)+loupe()+'<button id="deliver" class="main">提交'+(pick===c.first?'初拍':'补拍')+' →</button>';
 }else{
  html=topLine()+'<h2>'+(asked?'领队回话':'还要喊大家再拍吗？')+'</h2>'+(asked?'<div class="reply">'+c.reply+'</div>':'<p>'+c.info+'</p>')+loupe()+
  button('deliver','直接交片','保留现在这张',0)+button('shoot',asked&&c.guest?'请老师归队，再拍一次':'原位补拍一次',asked&&c.guest?'请误入者离开，并提醒全员睁眼':'提醒全员睁眼，不改变站位',asked&&c.guest?6:4)+
  (asked?'':button('ask','先请领队核名单','确认缺席或误入，仍有时间补拍',4))+
  '<p class="note">只有一次补拍机会。核对名单花 4 秒，原位补拍 4 秒，换人补拍 6 秒。</p>';
 }
 $('panel').innerHTML=html;
 if($('ask'))$('ask').onclick=()=>{asked=true;used+=4;render()};
 if($('shoot'))$('shoot').onclick=()=>{
  const replace=asked&&c.guest;used+=replace?6:4;taken=replace?2:1;pick=taken;
  // A second exposure can also introduce a blink when the original was clean.
  if(c.first===1)pick=taken=0;
  face=14;highlight=false;render();focusPhoto();
 };
 if($('deliver'))$('deliver').onclick=()=>{
  const m=metric(c,pick,used);
  final={m,pic:pick,ok:m.valid===20&&used===optimal(c)};
  scores[round]=final.ok;boxes=true;highlight=false;face=c.guest?9:14;render();focusPhoto();
 };
 if($('next'))$('next').onclick=()=>{
  round=(round+1)%3;if(!round)scores=[];
  face=used=0;highlight=asked=false;taken=final=null;pick=cfg().first;render();focusPhoto();
 };
 if($('back')){$('back').onclick=()=>inspect(face-1);$('forward').onclick=()=>inspect(face+1)}
 if($('return'))$('return').onclick=toggle;
 for(const btn of document.querySelectorAll('[data-switch]'))btn.onclick=()=>{
  if(compare)sample=+btn.dataset.switch;else pick=+btn.dataset.switch;
  render();
 };
 panelPic();
}
function focusPhoto(){if(innerWidth<=860)$('stage').scrollIntoView({block:'start'})}
function toggle(){compare=!compare;boxes=true;highlight=false;render();focusPhoto()}
$('mode').onclick=toggle;
$('boxes').onclick=()=>{boxes=!boxes;panelPic()};
for(let i=0;i<20;i++){
 const b=document.createElement('button');b.id='f'+i;b.setAttribute('aria-label',seat(i));b.onclick=()=>inspect(i);$('targets').appendChild(b);
 const t=document.createElement('button');t.className='thumb';t.id='t'+i;t.innerHTML='<span>'+num(i+1)+'</span>';t.setAttribute('aria-label','放大'+seat(i));t.onclick=()=>inspect(i);$('strip').appendChild(t);
}
document.onkeydown=e=>{if(!e.ctrlKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect(face+(e.key==='ArrowLeft'?-1:1))}};
window.addEventListener('resize',panelPic);
render();
