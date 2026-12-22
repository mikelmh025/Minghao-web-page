const $=q=>document.querySelector(q),panel=$('aside'),slider=$('input')
const views=['原片 · 侧面','侧面 · 半速','正面 · 双手','背面 · 双手']
const takes=[[40,54],[48,48],[56,41]]
let reference=false,round=0,cam=0,frame=0,playing=false,start,done=false,score=0,handle
function paint(f){
 frame=f;slider.value=f;$('#time').textContent='F'+String(f).padStart(2,'0')+' / 95'
 $('#view').textContent=views[cam];if(reference)$("#view").textContent="对照 · 同步推举"; const first=Math.min(...takes[round]);drawMotion(f,cam,reference?[first,first]:takes[round],done)
}
function pause(){playing=false;cancelAnimationFrame(handle);$('#play').textContent='播放'}
function run(){
 pause();if(frame>=95)paint(0);playing=true;$('#play').textContent='暂停'
 const speed=cam===1?12:24;start=performance.now()-frame*1000/speed
 function tick(t){if(!playing)return;paint(Math.min(95,Math.max(0,Math.floor((t-start)*speed/1000))));if(frame===95)pause();else handle=requestAnimationFrame(tick)}
 handle=requestAnimationFrame(tick)
}
slider.oninput=()=>{pause();paint(+slider.value)}
$('#prev').onclick=()=>{pause();paint(Math.max(0,frame-1))}
$('#next').onclick=()=>{pause();paint(Math.min(95,frame+1))}
$('#play').onclick=()=>playing?pause():run()
function options(title,note,items,fn){
 panel.innerHTML='<small>第 '+(round+1)+' / 3 组</small><h2>'+title+'</h2><p>'+note+'</p><div class="actions">'+items.map((v,i)=>'<button><b>'+'ABCD'[i]+'</b>'+v+'</button>').join('')+'</div>'
 panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>fn(i))
}
function reset(){reference=false;cam=0;done=false;paint(0)
 options('你想看哪段？','橙色这一只挡住了蓝色那只。两台备用相机拍的是同一次推举。',['侧面慢放','正面全景','背面全景'],i=>{
 cam=i+1;paint(0);run();options('哪一只先到顶？','可以暂停逐帧看。两侧小图记录各自的高度。',['橙色先到','蓝色先到','同时','这个角度看不出来'],decide)
 });if(!matchMedia('(prefers-reduced-motion: reduce)').matches)run()
}
function decide(ans){
 pause();const [a,b]=takes[round],result=a===b?2:a<b?0:1,ok=cam!==1&&ans===result
 if(ok)score++
 const blind=cam===1;done=true;cam=2;paint(Math.min(a,b))
 panel.innerHTML='<small>正面回放　·　答对 '+score+' / '+(round+1)+'</small><h2>'+['橙色早了 '+(b-a)+' 帧','蓝色早了 '+(a-b)+' 帧','两边同时到顶'][result]+'</h2><p class="feedback">'+(blind?'侧面确实看不见蓝色。选能看见双手的镜头，再判断先后才能得分。':ok?'判断正确。':'再看一眼两只哑铃到顶的时刻。')+'</p><p>橙色 F'+a+'，蓝色 F'+b+'。'+(a===b?'两条曲线一起到顶。':'停在先到顶的这一帧，红框里那只还在往上走。')+'</p><div class="actions"><button id="compare">看同时到顶的对照</button><button class="primary" id="again">'+(round===2?'再来一遍':'下一组 →')+'</button></div>'
 $('#compare').onclick=()=>{pause();reference=!reference;paint(frame);$('#compare').textContent=reference?'回到学员原片':'看同时到顶的对照'}
 $('#again').onclick=()=>{round=(round+1)%3;if(!round)score=0;reset()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});reset()
