const $=q=>document.querySelector(q),v=$('video'),bar=$('input'),layers=$('svg')
const motions={
 bar:{h:'翻上去了，这次算吗？',intro:'两次都撑到了杠上。找出摆动时脚超过横杠的那次，标出越线的一帧。',views:['斜前方','正侧面','横杠特写'],prompt:'哪一组的鞋尖高过了横杠？',peak:49,rule:'按 <a href="https://games.crossfit.com/workouts/open/2025/2" target="_blank" rel="noopener">CrossFit Open 25.2</a> 的单杠双力臂标准，摆动中脚的任何部分都不能高过横杠。这题用鞋尖最高处与杠高比较。'},
 snatch:{h:'接住了，还是又推了一下？',intro:'两次最后都举稳了。找出蹲到底之后还在伸肘的那次，标出继续伸肘的一帧。',views:['斜前方','正面','接杠特写'],prompt:'哪一组在最低点之后还有推举动作？',peak:64,rule:'按 <a href="https://iwf.sport/wp-content/uploads/downloads/2026/10/IWF-TCRR-2026.pdf#page=6" target="_blank" rel="noopener">IWF 技术规则 2.5.1.4</a>，到达下蹲最低点后仍继续伸臂属于 press-out。这里用模拟髋部最低点作为时间参照。'}}
let lift,cfg,take=0,cam=0,f=0,mark=null,review=false,bad,rate=.5,token=0
const name=i=>'AB'[i],pad=i=>'F'+String(i).padStart(3,'0'),file=()=>lift+Number(take===bad)+cam
const pressed=(selector,k)=>document.querySelectorAll(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
function display(i){
 f=Math.max(0,Math.min(119,i));bar.value=f;$('#stamp').textContent=name(take)+' · '+pad(f)
 layers.innerHTML=''
 $('#note').textContent=review?'':'切换机位不会改变进度。拖动进度条，或用左右方向键逐帧看。'
 if(!review)return
 const row=tracking[file()][f],isBar=lift==='bar',wrong=take===bad
 const [x,y,h,qty]=row
 const active=isBar?qty>0:(f>62&&f<=71&&wrong)
 let color=active?'#ff464b':'#cafb64'
 if(isBar)layers.innerHTML='<path d="M0 '+h+'H960" stroke="white" stroke-width="3" stroke-dasharray="11 6" opacity=".85"/>'
 if(cam!==0&&isBar)$('#note').textContent='白线为横杠高度。鞋尖'+(qty>0?'高出':'低于')+'约 '+Math.abs(qty).toFixed(1)+' cm。'
 else if(isBar)$('#note').textContent='斜机位存在视差。切到正侧面或特写核对鞋尖高度。'
 else $('#note').textContent=(f<62?'尚未到达':'已到达')+'最低点 F062　·　肘关节距伸直还差 '+Math.round(qty)+'°'
 if((isBar&&cam===0))layers.innerHTML=''
 if(isBar?f>39&&f<58:f>=55&&f<80)layers.innerHTML+='<rect x="'+(x-47)+'" y="'+(y-42)+'" width="94" height="84" rx="4" fill="none" stroke="'+color+'" stroke-width="6"/>'
}
function go(i){v.pause();display(i);if(v.readyState>=1)v.currentTime=(f+.1)/30}
function load(){
 if(review&&$('#diff'))$('#diff').textContent=take===bad?'同帧切换到合格组':'同帧切换到失误组';const ticket=++token;v.pause();$('#status').textContent='载入录像…'
 pressed('#takes',take);pressed('#angles',cam);display(f)
 v.onloadedmetadata=()=>{if(ticket===token){v.playbackRate=rate;v.currentTime=(f+.1)/30}}
 v.onloadeddata=()=>{if(ticket===token)$('#status').textContent=''}
 v.onerror=()=>$('#status').textContent='录像未载入，请刷新重试。'
 v.src='film/'+file()+'.mp4'
}
function reset(id){
 lift=id;cfg=motions[id];bad=id==='bar'?1:0;take=0;cam=0;review=false;mark=null;f=id==='bar'?40:48
 history.replaceState(null,'','#'+id)
 pressed('.lifts',Number(id==='snatch'))
 $('h1').textContent=cfg.h;$('#intro').textContent=cfg.intro;$('#prompt').textContent=cfg.prompt;$('#rule').innerHTML=cfg.rule
 $('#angles').innerHTML=cfg.views.map(x=>'<button>'+x+'</button>').join('')
 document.querySelectorAll('#angles button').forEach((b,i)=>b.onclick=()=>{cam=i;load()})
 $('#result').hidden=true;$('#answer').hidden=false;$('#judge').disabled=true;$('#event').textContent='';load()
}
function toggle(){if(v.paused){if(f===119)go(0);v.playbackRate=rate;v.play().catch(()=>{})}else v.pause()}
v.onplay=()=>{$('#play').textContent='暂停';const t=token;function tick(){if(!v.paused&&t===token){display(Math.floor(v.currentTime*30));requestAnimationFrame(tick)}}tick()}
v.onpause=()=>$('#play').textContent='播放';v.onended=()=>display(119)
$('#bar').onclick=()=>reset('bar');$('#snatch').onclick=()=>reset('snatch')
$('#play').onclick=toggle;$('.view').onclick=toggle;$('#back').onclick=()=>go(f-1);$('#forward').onclick=()=>go(f+1)
bar.oninput=()=>go(+bar.value)
$('#speed').onclick=()=>{rate=rate===.5?.25:rate===.25?1:.5;v.playbackRate=rate;$('#speed').textContent=rate+'×'}
document.querySelectorAll('#takes button').forEach((b,i)=>b.onclick=()=>{take=i;load()})
$('#flag').onclick=()=>{go(f);mark={take,f};$('#judge').disabled=false;$('#event').textContent='已标记 '+name(take)+' 组 · '+pad(f)}
$('#judge').onclick=()=>{
 const barLift=lift==='bar',match=mark.take===bad,proof=barLift?tracking.bar11[mark.f][3]>0:mark.f>62&&mark.f<=71
 review=true;take=bad;cam=2;f=cfg.peak;load()
 $('#answer').hidden=true;$('#result').hidden=false
 const why=barLift?'B 组的鞋尖在 F048 至 F051 高过杠。A 组最接近时仍在杠下。':'两组都在 F062 到底。A 组此时还差约 40°，直到 F071 才伸直。B 组在 F060 已经伸直。'
 $('#result').innerHTML='<h2>'+(match?(proof?'这一帧能证明。':'组别对了，再看时间。'):'再看 '+name(bad)+' 组。')+'</h2><p>你的标记　'+name(mark.take)+' · '+pad(mark.f)+'</p><p>'+why+'</p><div class="actions"><button id="diff">同帧切换到合格组</button><button id="point">回到我的标记</button><button id="focus">回看判定帧</button><button class="primary" id="talkStart">回到场边，听选手说 →</button><button id="other">'+(barLift?'看抓举':'看双力臂')+' →</button></div>'
 $('#diff').onclick=()=>{take=1-take;load()};$('#point').onclick=()=>{take=mark.take;f=mark.f;load()};$('#focus').onclick=()=>{take=bad;cam=2;f=cfg.peak;load()}
 $('#talkStart').onclick=talk
 $('#other').onclick=()=>{reset(barLift?'snatch':'bar');window.scrollTo(0,0)}
}
document.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(f+(e.key==='ArrowRight'?1:-1))}})
function talk(person=0){
 v.pause();review=true;take=bad;cam=2;f=cfg.peak;load()
 $('#answer').hidden=true;$('#result').hidden=false
 history.replaceState(null,'','#'+lift+'-talk');corner(lift,lift==='bar'?'看抓举 →':'看双力臂 →',person===1?1:0)
}
$('#skip').onclick=talk
const start=location.hash;reset(start.includes('snatch')?'snatch':'bar')
if(start.includes('-talk'))talk(start.endsWith('-2')?1:0)
