const scenes=[
 {id:'lighting',job:'片场灯光师',title:'这盏灯，<br>藏哪儿？',text:'收音机广告只拍四秒。开头和结尾都没事，镜头一绕，灯架就从镜子里冒出来了。',go:'挪一挪灯',thumb:'preview/light.jpg',film:['before','fixed'],opts:['初拍','挪灯后'],compare:'fixed'},
 {id:'coach',job:'健身教练',title:'哪只手<br>快了半拍？',text:'学员发来一段侧拍，两只哑铃几乎叠在一起。还能跟他要一个镜头，你想从哪儿看？',go:'挑个机位',thumb:'preview/coach.jpg',film:['coach']},
 {id:'care',job:'居家陪护',title:'这通电话，<br>谁来拨？',text:'陈阿姨想跟外孙女视频。昨天你替她拨通了，今天她却把手机拿了回去。',go:'听听她怎么说',thumb:'care/call.webp',still:'三次通话　/　陈阿姨家'},
 {id:'relay',job:'体育导播',title:'交棒那一下，<br>被挡住了。',text:'红旗刚好扫过四道。你只能跟一位摄影师说一句话，然后剪出一段完整的交棒回放。',go:'接通场边',thumb:'preview/relay.jpg',film:['relay0','relay1'],opts:['遮挡','换机位'],compare:'compare'},
 {id:'photo',job:'活动摄影师',title:'二十张脸，<br>人齐了吗？',text:'报名表上正好二十个人。散场前只够再按一次快门，先看看后排最右边那位。',go:'检查合影',thumb:'photo/first.webp',pics:['first','checked'],opts:['初拍','补拍'],compare:'compare',still:'工作坊合影'},
 {id:'archive',job:'影像档案员',title:'盒盖上写着<br>1986 年。',text:'盒子里却夹着一张 1958 年的首映单。下一班要去另一家馆，你只能给他留一句提醒。',go:'打开交班簿',thumb:'preview/archive.jpg',still:'C-018　/　落潮以后'}
]
const $=s=>document.querySelector(s),stage=$('#stage'),play=$('#play'),bar=$('input'),clock=$('#clock'),swap=$('#switch')
let index=0,video=null,take=0,raf=0
function icon(running){
 play.setAttribute('aria-label',running?'暂停预览':'播放预览')
 play.innerHTML='<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor"><path d="'+(running?'M4 3h4v14H4zM12 3h4v14h-4z':'M4 2l14 8L4 18z')+'"/></svg>'
}
function progress(){
 cancelAnimationFrame(raf)
 let f=Math.min(95,Math.round(video.currentTime*24));bar.value=f
 bar.style.setProperty('--pos',f/95*100+'%');clock.textContent='F'+String(f).padStart(2,'0')+' / 95'
 if(!video.paused)raf=requestAnimationFrame(()=>{if(video&&!video.paused)progress()})
}
function toggle(){if(video.paused)video.play().catch(()=>icon(false));else video.pause()}
bar.oninput=()=>{video.pause();video.currentTime=bar.value/24;progress()}
play.onclick=toggle
function loadMedia(which,start=false){
 const s=scenes[index],pos=video&&!start?video.currentTime:0,run=start?!matchMedia('(prefers-reduced-motion: reduce)').matches:video&&!video.paused
 if(video){cancelAnimationFrame(raf);video.onplay=video.onpause=video.onerror=video.onloadedmetadata=video.onseeked=null;video.pause();video.removeAttribute('src');video.load();video=null}
 stage.replaceChildren();take=which
 Array.from(swap.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===take))
 play.hidden=bar.hidden=!s.film
 if(!s.film){
 const image=new Image();image.alt=s.job;image.src=s.pics?'photo/'+s.pics[take]+'.webp':s.thumb
 stage.append(image);clock.textContent=s.still;return
 }
 const v=document.createElement('video');video=v;v.muted=true;v.loop=true;v.playsInline=true;v.poster=s.thumb;v.preload='auto';v.setAttribute('aria-label',s.job+'预览')
 v.onplay=()=>{if(v===video){icon(true);progress()}}
 v.onpause=()=>{if(v===video){icon(false);progress()}}
 v.onseeked=()=>{if(v===video&&v.paused)progress()}
 v.onclick=toggle;v.style.cursor='pointer'
 v.onloadedmetadata=()=>{if(v===video){v.currentTime=pos||(!run&&start?(index===1?40:53)/24:0);if(run)v.play().catch(()=>icon(false))}}
 v.onerror=()=>{if(v===video&&v.hasAttribute('src')){bar.hidden=play.hidden=true;clock.textContent='预览未加载，可直接进入'}}
 icon(false);stage.append(v);v.src='preview/'+s.film[take]+'.mp4';progress()
}
function show(i){
 index=(i+scenes.length)%scenes.length
 const s=scenes[index];$('#meta').innerHTML='<span>0'+(index+1)+' / 06</span>'+s.job
 $('h1').innerHTML=s.title;$('#text').textContent=s.text
 $('#enter').href=s.id+'/';$('#enter').textContent=s.go
 $('#compare').hidden=!s.compare;$('#compare').href=s.id+'/#'+s.compare
 swap.replaceChildren()
 s.opts?.forEach((txt,n)=>{let btn=document.createElement('button');btn.textContent=txt;btn.onclick=()=>{if(n!==take)loadMedia(n)};swap.append(btn)})
 Array.from($('nav').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
 loadMedia(0,true)
}
function go(i){i=(i+scenes.length)%scenes.length;history.replaceState(null,'','#'+scenes[i].id);show(i)
 if(document.querySelector('.feature').getBoundingClientRect().top<0)document.querySelector('.feature').scrollIntoView({block:'start'})}
scenes.forEach((s,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="'+s.thumb+'"><span class="cap"><span class="num">0'+(i+1)+'</span>'+s.job+'</span>'
 b.onclick=()=>go(i);$('nav').append(b)
})
$('#next').onclick=()=>go(index+1);$('#prev').onclick=()=>go(index-1)
function route(){show(Math.max(0,scenes.findIndex(s=>s.id===location.hash.slice(1))))}
window.addEventListener('hashchange',route);route()
