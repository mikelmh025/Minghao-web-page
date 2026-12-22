const $=q=>document.querySelector(q),panel=$('aside')
const scenes=[
 {day:'周一 · 晚饭后',line:'“我都找到宁宁的名字了，再点哪儿呀？明天你休息，我也想给她打。”',right:1,
 replies:['“接通是接通了，明天你不在，我还是不会呀。”','“原来是这个小摄像机，我点一下……宁宁，看得到我吗？”','“我就是不知道下一步按哪儿，你倒是指给我看看呀。”'],
 why:'她想自己练一次，也明确要了提示。指给她看，把最后一下留给她。'},
 {day:'周二 · 傍晚',line:'“昨天你指的是……哎，等等，让我想想。”',right:2,
 replies:['“哎，我正要自己试试呢。”','“你一说我就想起来了，可我想试试自己能不能记住。”','“找到啦，摄像机这个！这次我没问你吧？”'],
 why:'这次她想试着自己回忆。等她动手，真要帮忙她会开口。'},
 {day:'周三 · 出门前',line:'“宁宁马上就要上车了。劳驾你帮我拨一下，通了给我，我有句话想跟她说。”',right:0,
 replies:['“谢谢。宁宁，上车记得给你妈报个平安啊。”','“我知道怎么打，今天就想请你帮忙。哎，她已经上车了。”','“我刚刚说请你帮我拨呀。她现在不方便接了。”'],
 why:'这次她明确请你代拨，接通后想自己聊。'}
]
const actions=['帮她拨通，接通后把手机递回去','指一下视频键，等她自己点','先等几秒，看看她接下来怎么做']
let i=0,history=[]
function show(){
 const s=scenes[i];$('#day').textContent=s.day;$('#words').textContent=s.line;$('#screen').textContent='宁宁　·　联系人详情'
 $('#record').innerHTML=scenes.map((s,k)=>'<span class="'+(history[k]==null?'':history[k]===s.right?'pass':'miss')+'"></span>').join('')
 panel.innerHTML='<small>第 '+(i+1)+' / 3 次</small><h2>你会怎么做？</h2><div class="actions">'+actions.map((a,n)=>'<button><b>'+'ABC'[n]+'</b>'+a+'</button>').join('')+'</div>'
 panel.querySelectorAll('button').forEach((btn,n)=>btn.onclick=()=>choose(n))
}
function choose(n){
 const s=scenes[i],ok=n===s.right;history[i]=n;show()
 $('#words').textContent=s.replies[n];$('#screen').textContent=i===2&&!ok?'暂未接通':i===0&&n===2?'还在联系人页面':'宁宁　·　视频已接通'
 panel.innerHTML='<small>'+(ok?'她得到了想要的帮助':'听听她怎么说')+'</small><h2>'+actions[n]+'</h2><p class="feedback">'+s.why+'</p><div class="actions"><button id="retry">换个做法</button><button id="next" class="primary">'+(i===2?'回看这三次':'过一天')+' →</button></div>'
 $('#retry').onclick=()=>{history.pop();show()}
 $('#next').onclick=()=>{if(i===2)review();else{i++;show()}}
}
function review(){
 const score=scenes.filter((s,k)=>history[k]===s.right).length
 panel.innerHTML='<small>三次通话</small><h2>有 '+score+' 次合她的心意</h2><div id="path">'+scenes.map((s,k)=>'<div class="'+(history[k]===s.right?'':'miss')+'"><strong>'+s.day+'</strong>'+actions[history[k]]+(history[k]===s.right?' ✓':'<br>她想要的是 · '+actions[s.right])+'</div>').join('')+'</div><button class="primary">重新试一次</button>'
 panel.querySelector('button').onclick=()=>{i=0;history=[];show()}
}
show()
