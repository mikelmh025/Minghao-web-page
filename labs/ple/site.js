const catalog=[
 {id:'coach',job:'健身教练',title:'同一段抓举，<br>你会怎么说？',text:'单杠双力臂和抓举，各有两段回放。先找出有争议的那一帧。下了场，两个选手想听的可能完全不同。',go:'去场边聊聊',thumb:'preview/coach.jpg',film:['snatch10','snatch11'],opts:['斜前方','正面'],compare:'snatch',cta:'先看动作回放'},
 {id:'candy',job:'糖葫芦师傅',title:'糖还牵着丝，<br>手要不要转？',text:'五颗山楂一起下锅。提得快了，背面没蘸到。转得久了，隔壁两颗又黏到了一起。',go:'试蘸一串',thumb:'preview/candy.jpg',film:['candy']},
 {id:'lighting',job:'片场灯光师',title:'这盏灯，<br>藏哪儿？',text:'收音机广告只拍四秒。开头和结尾都没事，镜头一绕，灯架就从镜子里冒出来了。',go:'挪一挪灯',thumb:'preview/light.jpg',film:['before','fixed'],opts:['初拍','挪灯后'],compare:'fixed'},
{id:'relay',job:'体育导播',title:'交棒那一下，<br>被挡住了。',text:'红旗刚好扫过四道。你只能跟一位摄影师说一句话，然后剪出一段完整的交棒回放。',go:'接通场边',thumb:'preview/relay.jpg',film:['relay0','relay1'],opts:['遮挡','换机位'],compare:'compare'},
{id:'photo',job:'活动摄影师',title:'二十张脸，<br>人齐了吗？',text:'报名表上正好二十个人。散场前只够再按一次快门，先看看后排最右边那位。',go:'检查合影',thumb:'photo/first.webp',pics:['first','checked'],opts:['初拍','补拍'],compare:'compare',still:'工作坊合影'},
{id:'archive',job:'影像档案员',title:'盒盖上写着<br>1986 年。',text:'盒子里却夹着一张 1958 年的首映单。下一班要去另一家馆，你只能给他留一句提醒。',go:'打开交班簿',thumb:'preview/archive.jpg',still:'C-018　/　落潮以后'},
 ...['civic','history','care','massage','listen','pet','bus','shop','labor','market'].map(id=>{
 const [,job,title,text,art]=entries.find(a=>a[0]===id)
 return {id,job,title,text,art,go:entries.findIndex(a=>a[0]===id)<4?'去现场问问':'听听下文',still:'情境练习　/　开放结局'}
 })
]
const scenes=families.flatMap(group=>group.ids.map(id=>catalog.find(s=>s.id===id)))
const $=s=>document.querySelector(s),stage=$('#stage'),play=$('#play'),bar=$('input'),clock=$('#clock'),swap=$('#switch')
let index=0,video=null,take=0,raf=0
function icon(running){
 play.setAttribute('aria-label',running?'暂停预览':'播放预览')
 play.innerHTML='<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor"><path d="'+(running?'M4 3h4v14H4zM12 3h4v14h-4z':'M4 2l14 8L4 18z')+'"/></svg>'
}
function progress(){
 cancelAnimationFrame(raf)
 const fps=scenes[index].id==='coach'?30:24,high=4*fps-1;bar.max=high;let f=Math.min(high,Math.floor(video.currentTime*fps+.0001));bar.value=f
 bar.style.setProperty('--pos',f/high*100+'%');clock.textContent='F'+String(f).padStart(2,'0')+' / '+high
 if(!video.paused)raf=requestAnimationFrame(()=>{if(video&&!video.paused)progress()})
}
function toggle(){if(video.paused)video.play().catch(()=>icon(false));else video.pause()}
bar.oninput=()=>{video.pause();video.currentTime=bar.value/(scenes[index].id==='coach'?30:24);progress()}
play.onclick=toggle
function loadMedia(which,start=false){
 const s=scenes[index],pos=video&&!start?video.currentTime:0,run=start?!matchMedia('(prefers-reduced-motion: reduce)').matches:video&&!video.paused
 if(video){cancelAnimationFrame(raf);video.onplay=video.onpause=video.onerror=video.onloadedmetadata=video.onseeked=null;video.pause();video.removeAttribute('src');video.load();video=null}
 stage.replaceChildren();take=which
 Array.from(swap.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===take))
 play.hidden=bar.hidden=!s.film
 if(s.art){const pic=document.createElement('div');pic.setAttribute('role','img');pic.setAttribute('aria-label',s.job);picture(pic,s.art);stage.append(pic);clock.textContent=s.still;return}
 if(!s.film){
 const image=new Image();image.alt=s.job;image.src=s.pics?'photo/'+s.pics[take]+'.webp':s.thumb
 stage.append(image);clock.textContent=s.still;return
 }
 const v=document.createElement('video');video=v;v.muted=true;v.loop=true;v.playsInline=true;v.poster=s.thumb;v.preload='auto';v.setAttribute('aria-label',s.job+'预览')
 v.onplay=()=>{if(v===video){icon(true);progress()}}
 v.onpause=()=>{if(v===video){icon(false);progress()}}
 v.onseeked=()=>{if(v===video&&v.paused)progress()}
 v.onclick=toggle;v.style.cursor='pointer'
 v.onloadedmetadata=()=>{if(v===video){v.currentTime=pos||(!run&&start?(s.id==='candy'?30:s.id==='coach'?64:53)/(s.id==='coach'?30:24):0);if(run)v.play().catch(()=>icon(false))}}
 v.onerror=()=>{if(v===video&&v.hasAttribute('src')){bar.hidden=play.hidden=true;clock.textContent='预览未加载，可直接进入'}}
 icon(false);stage.append(v);if(s.id==='coach')v.defaultPlaybackRate=v.playbackRate=.65;v.src=(s.id==='coach'?'coach/film/':'preview/')+s.film[take]+'.mp4?v=2';progress()
}

const pad=n=>String(n).padStart(2,'0')
let variant=0
function showContext(){
 const s=scenes[index],r=getRole(s.id),[line,question]=r.pair[variant]
 $('#speaker').textContent=r.source+(variant?' · 情境二':' · 情境一')
 $('#quote').textContent=line
 $('#call').replaceChildren()
 const cue=document.createElement('strong');cue.textContent='你来判断'
 $('#call').append(cue,question)
 $('#change').textContent='⇄  '+(variant?'换回去':r.change)
 $('#change').setAttribute('aria-pressed',!!variant)
 if(s.id==='coach')$('#enter').href='coach/#snatch-talk'+(variant?'-2':'')
}
$('#change').onclick=()=>{variant=1-variant;showContext()}
function show(i){
 index=(i+scenes.length)%scenes.length
 const s=scenes[index],r=getRole(s.id)
 $('#meta').innerHTML='<span>'+pad(index+1)+' / 16</span>'+r.family.label+'　·　'+s.job
 $('h1').innerHTML=s.title;$('#ai').textContent=r.ai
 $('#whose').textContent=s.job+'的判断';$('#why').textContent=decisions[s.id]
 $('#enter').href=s.art&&s.id!=='care'?'stories/#'+s.id:s.id+'/';$('#enter').textContent=s.go
 $('#compare').hidden=!s.compare;$('#compare').href=s.id+'/#'+s.compare;$('#compare').textContent=s.cta||'看对照'
 variant=0;showContext()
 swap.replaceChildren()
 s.opts?.forEach((txt,n)=>{let btn=document.createElement('button');btn.textContent=txt;btn.onclick=()=>{if(n!==take)loadMedia(n)};swap.append(btn)})
 document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
 document.querySelectorAll('.filters button').forEach((b,j)=>b.setAttribute('aria-pressed',r.family===families[j]))
 document.querySelectorAll('.topic').forEach((group,k)=>group.style.order=families[k]===r.family?-1:k)
 loadMedia(0,true)
}
function go(i){
 i=(i+scenes.length)%scenes.length
 history.replaceState(null,'','#'+scenes[i].id)
 show(i)
 if(document.querySelector('.feature').getBoundingClientRect().top<0)window.scrollTo(0,0)
}
families.forEach(({label,why,ids},k)=>{
 const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>go(k*4);$('.filters').append(btn)
 const group=document.createElement('div');group.className='topic'
 const row=document.createElement('div');row.className='shelftop'
 const h=document.createElement('h3');h.textContent=label
 const explain=document.createElement('p');explain.textContent=why
 row.append(h,explain)
 const list=document.createElement('div');list.className='gallery'
 ids.forEach((id,j)=>{
 const i=k*4+j,s=scenes[i],b=document.createElement('button')
 b.innerHTML=(s.art?'<span class="cover"></span>':'<img alt="" src="'+s.thumb+'?v=2">')+'<span class="cap"><span class="num">'+pad(i+1)+'</span>'+s.job+'</span><span class="caption">'+getRole(id).caption+'</span>'
 if(s.art)picture(b.firstChild,s.art)
 b.onclick=()=>go(i);list.append(b)
 })
 group.append(row,list);$('nav').append(group)
})
$('#next').onclick=()=>go(index+1);$('#prev').onclick=()=>go(index-1)
function route(){show(Math.max(0,scenes.findIndex(s=>s.id===location.hash.slice(1))))}
window.addEventListener('hashchange',route);route()
