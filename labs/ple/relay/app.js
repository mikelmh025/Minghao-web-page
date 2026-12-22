'use strict';
const $=s=>document.getElementById(s),ctx=$('display').getContext('2d',{alpha:false});
const frames=new Map();
let round=0,stage=0,selected=-1,called=-1,submitted=-1,current=32,view='main',sound=true,voice=null;
let playing=false,stamp=0,rate=1,tick=0,points=[],positions=[],cfg,choices,correct;
function load(feed,f){
 const key=N*feed+f;
 if(frames.has(key))return frames.get(key);
 const im=new Image(),entry={im,done:false};frames.set(key,entry);
 im.onload=()=>{entry.done=true;if((pair||[activeEdit()]).some(a=>{const s=source(a,current);return s.feed===feed&&s.frame===f}))draw()};
 im.onerror=()=>{$('wait').hidden=false;$('wait').textContent='画面载入失败，请重新打开完整文件。'};
 im.src=clips[feed][f];
 if(frames.size>60)frames.delete(frames.keys().next().value);
 return entry;
}
function activeEdit(){return view==='main'?null:choices[view==='mine'?submitted:correct]}
function draw(){
 if(pair)return drawPair();
 const edit=activeEdit(),s=source(edit,current),entry=load(s.feed,s.frame);
 if(!entry.done)return;
 $('wait').hidden=true;
 ctx.drawImage(entry.im,0,0,1024,576);
 const flash=s.frame===cfg.flashes[0];
 if(flash){ctx.fillStyle='#fbfdff8c';ctx.fillRect(0,0,1024,576)}
 $('cam').textContent='CAM '+pad(s.camera)+(flash?'  /  SYNC':'');
 $('src').textContent='源 '+F(s.local);
 $('counter').textContent=F(current)+' / 95';
 $('cursor').style.left=(current+.5)/N*100+'%';$('scrub').value=current;
 const cut=current>=IN&&current<OUT;
 const obstacle=s.feed===3||s.feed===0;
 let notice='',rect;
 if(edit&&edit.shift&&((current>=IN&&current<IN+5)||(current>=OUT&&current<OUT+5))){
  const gap=(cut?1:-1)*edit.shift;
  notice=(gap>0?'跳过 ':'重复 ')+Math.abs(gap)+' 帧';rect=[7,7,1010,562];
 }else if(cut&&s.feed===2){
  notice='跟错队 · 五道';rect=[22,58,977,460];
 }else if(obstacle&&s.frame>=42&&s.frame<=53){
  notice='交棒被挡';rect=flagBoxes[s.feed][s.frame];
 }
 if(rect){
  ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#48050c8a';ctx.strokeRect(...rect);
  ctx.lineWidth=5;ctx.strokeStyle='#ff363e';ctx.strokeRect(...rect);
 }
 $('warn').hidden=!notice;$('warn').textContent=notice;
 for(let k=1;k<10;k++){const a=source(edit,(current+k)%N);load(a.feed,a.frame)}
}
function stop(){
 playing=false;cancelAnimationFrame(tick);
 $('playIcon').setAttribute('d','M5 2L18 10 5 18Z');
}
function go(f){stop();current=Math.max(0,Math.min(95,f));draw()}
function play(){
 stop();playing=true;
 if(current===95)current=0;
 $('playIcon').setAttribute('d','M5 2H9V18H5ZM12 2H16V18H12Z');
 stamp=performance.now()-current*1000/24/rate;draw();
 function loop(t){
  if(!playing)return;
  const n=Math.min(95,Math.floor((t-stamp)*.024*rate));
  if(n>current){
   if((pair||[activeEdit()]).every(a=>{const s=source(a,n);return load(s.feed,s.frame).done})){current=n;draw()}
   else stamp=t-(current+1)*1000/24/rate;
  }
  if(current===95)stop();else tick=requestAnimationFrame(loop);
 }
 tick=requestAnimationFrame(loop);
}
function toggle(){if(playing)stop();else play()}
function show(v,f=current,run=false){
 stop();view=v;$('jumps').hidden=stage!==2;
 for(const [id,k] of [['mainView','main'],['myView','mine'],['refView','ref']]){
  $(id).hidden=k!=='main'&&stage<2;
  $(id).setAttribute('aria-pressed',v===k);
 }
 const a=activeEdit();
 $('insert').textContent=a?'CAM '+pad(a.camera)+' · '+F(a.start)+'–'+F(a.end):'替换 36 帧';
 $('insert').className=a?(a.ok?'ok':'err'):'';
 $('elabel').textContent=a?'01 → '+pad(a.camera)+' → 01':'替换 F30–65，F66 切回';
 go(f);if(run)play();
}
function speak(){
 if(voice)voice.pause();
 if(!sound||called===3||called<0)return;
 voice=new Audio(replies[cfg.answers[called]]);
 voice.play().catch(()=>{});
}
function choose(list,cut=false){
 return '<div class="choices">'+list.map((row,i)=>'<button class="choice '+(cut?'cut':'')+'" aria-pressed="false" data-idx="'+i+'"><span class="key">'+letter(i)+'</span>'+(cut?'<b>CAM '+pad(row.camera)+'</b><small>'+F(row.start)+' – '+F(row.end)+'</small>':'<div><b>'+row[0]+'</b><small>'+row[1]+'</small></div>')+'</button>').join('')+'</div>';
}
function radio(){
 return '<div class="reply"><div class="replyTop">'+(called===3?'未通话':'CAM '+pad(called+1)+'　/　现场回话<button id="again">↻ 重听</button>')+'</div>'+(called===3?'没有补充信息。':messages[cfg.answers[called]])+'</div>';
}
function review(){
 const a=choices[submitted],r=choices[correct],time=a.shift;
 const fact=cfg.answers[called]!==undefined?messages[cfg.answers[called]]:'未使用通话机会。';
 const row=(name,yes,label)=>'<div class="stat"><span>'+name+'</span><b class="'+(yes?'':'red')+'">'+label+'</b></div>';
 let msg=a.ok?'交棒只出现一次，两个切点的时间都连续。':'';
 if(a.feed===2)msg+='你切到了五道绿队。';
 if(a.feed===3)msg+='特写也被红旗挡住，观众看不到接棒。';
 if(time)msg+='切入时'+(time>0?'漏掉':'重复')+Math.abs(time)+' 帧，切回时又'+(time>0?'重复':'漏掉')+'了同样多的帧。';
 const math='30 + ('+cfg.flashes[r.camera-1]+' − '+cfg.flashes[0]+') = '+r.start;
 const valuable=called===round+1;
 return '<h2 class="'+(a.ok?'green':'red')+'">'+(a.ok?'回放通过':'这段需要重剪')+'</h2><p>'+msg+'</p>'+
 row('通话能否确定机位',valuable,valuable?'能确定':'信息不足')+
 row('机位原片',a.feed===1,a.feed===1?'四道 · 清晰':a.feed===2?'五道 · 错队':'四道 · 遮挡')+
 row('时间连续性',!time,time?'错开 '+Math.abs(time)+' 帧':'两刀同步')+
 '<div class="note"><b>选了 '+letter(submitted)+'　/　可播 '+letter(correct)+' · CAM '+pad(r.camera)+'　'+F(r.start)+'–'+F(r.end)+'</b>切入点加上特写与主机位的闪光帧差。<div class="calc">'+math+'</div></div>'+
 '<p class="explain">'+fact+' '+cfg.idea+'</p>'+
 '<div class="actions"><button id="reviewMine">重看我的剪辑</button><button id="reviewRef">看正确回放</button></div>'+
 '<button id="advance" class="primary">'+(round===0?'下一轮 · 换一组机位 →':'查看两轮结果 →')+'</button>';
}
function renderPanel(){
 $('steps').innerHTML=['01　通话','02　选片','03　复盘'].map((s,i)=>'<'+(i===stage?'strong':'span')+'>'+s+'</'+(i===stage?'strong':'span')+'>').join('<i></i>');
 let html;
 if(stage===0){
  html='<h2>'+cfg.title+'</h2><p>'+cfg.brief+'</p><div class="note"><b>只能问一位摄影师一句话</b>导播台只有 01 的画面。两路特写可以按帧调取，交卷前无法预览。</div>'+choose(questions)+'<button class="primary" id="confirm" disabled>接通对讲机 →</button><p class="hint">确认后，不能换人或追加提问。</p>';
 }else if(stage===1){
  html=radio()+'<h2>哪一段能直接切进去？</h2><p>替换 01 的 F30–65，首尾都算。三机帧率相同，闪光发生在同一刻。请用特写机位自己的帧号。</p>'+choose(choices,true)+'<button class="primary" id="confirm" disabled>锁定剪辑并回放 →</button><p class="hint">保留主机位 F00–29 和 F66–95。</p>';
 }else html=review();
 $('panel').innerHTML=html;
 if($('again'))$('again').onclick=()=>{if(!sound)$('audio').click();speak()};
 if(stage<2){
  const buttons=[...document.querySelectorAll('.choice')];
  buttons.forEach((b,i)=>b.onclick=()=>{
   selected=i;buttons.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));$('confirm').disabled=false;
   if(!stage)$('confirm').textContent=i===3?'不通话，直接选片 →':'接通 '+pad(i+1)+' 号机位 →';
  });
  $('confirm').onclick=()=>{
   if(selected<0)return;
   if(!stage){
    called=selected;stage=1;selected=-1;renderPanel();speak();
    if(innerWidth<=860)document.querySelector('.sync').scrollIntoView({block:'start'});
   }else{
    if(voice)voice.pause();
    submitted=selected;selected=-1;stage=2;
    points[round]=choices[submitted].ok;positions[round]=called===round+1;
    renderPanel();show('mine',0,true);focusScreen();
   }
  };
 }else{
  $('reviewMine').onclick=()=>{show('mine',0,true);focusScreen()};
  $('reviewRef').onclick=()=>{show('ref',0,true);focusScreen()};
  $('advance').onclick=()=>{if(!round)startRound(1);else summary()};
 }
}
function focusScreen(){if(innerWidth<=860)document.querySelector('.monitor').scrollIntoView({block:'start'})}
function summary(){
 stop();$('steps').textContent='两轮复盘　/　FINAL';
 $('panel').innerHTML='<h2>可播回放　'+points.filter(Boolean).length+' / 2</h2><p>你的通话有 '+positions.filter(Boolean).length+' 次能唯一确定可用的机位。</p>'+points.map((p,i)=>'<div class="note"><b>第 '+(i+1)+' 轮　'+(p?'通过':'需重剪')+' · '+(positions[i]?'问到了关键信息':'信息不足')+'</b>'+cases[i].idea+'</div>').join('')+'<button class="primary" id="restart">重新开始</button>';
 $('restart').onclick=()=>{points=[];positions=[];startRound(0)};
}
function startRound(n){
 round=n;stage=0;selected=called=submitted=-1;
 cfg=cases[n];choices=edits(cfg);correct=choices.findIndex(e=>e.ok);
 $('progress').innerHTML='0'+(round+1)+' / 02 <i class="on"></i><i class="'+(round?'on':'')+'"></i>';
 $('clocks').innerHTML=cfg.flashes.map((v,i)=>'<div class="clock"><span>CAM 0'+(i+1)+'</span><b>'+F(v)+'</b></div>').join('');
 renderPanel();show('main',32);focusScreen();
}
$('audio').onclick=()=>{sound=!sound;if(!sound&&voice)voice.pause();$('audio').textContent=sound?'语音开':'语音关';$('audio').setAttribute('aria-pressed',sound)};
$('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;$('speed').textContent=rate+'×';if(playing)play()};
$('play').onclick=$('display').onclick=toggle;
$('prev').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1);
$('full').onclick=()=>{if(pair){go(0);play()}else show(view,0,true)};
$('scrub').oninput=e=>go(+e.target.value);
$('mainView').onclick=()=>show('main');$('myView').onclick=()=>show('mine');$('refView').onclick=()=>show('ref');
document.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='Space'&&!e.target.closest('button,summary')){e.preventDefault();if(!e.repeat)toggle()}
 if(e.target.matches('input'))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))}
};
document.onvisibilitychange=()=>{if(document.hidden){stop();if(voice)voice.pause()}};
for(const b of document.querySelectorAll('#jumps button'))b.onclick=()=>go(+b.dataset.f);
