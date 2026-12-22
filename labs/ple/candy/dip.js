const $=q=>document.querySelector(q),g=$('canvas').getContext('2d'),ui=[...document.querySelectorAll('label input')]
const {sin,cos,PI,hypot}=Math,clamp=v=>Math.min(1,Math.max(0,v)),tau=2*PI,surface=461
const fruit=[0,1,2,3,4].map((i)=>({x:166+i*166,r:[77,79,76,79,75][i]}))
function simulate(v,r,m){
 const particles=[],wet=fruit.map(()=>new Array(72).fill(false)),frames=[]
 function string(a,b,len,width,bridge){
 const p=Array.from({length:15},(_,i)=>({x:a.x+(b.x-a.x)*i/14,y:a.y+(b.y-a.y)*i/14,vx:0,vy:0}))
 return {p,a,b,L:len/14,w:width,bridge,cut:-1}
 }
 const depth=clamp((1-v)*.82+.1)
 const start=.26+depth*.73
 let anchors=[],prev=[],links=[],peak=0,flags=[]
 for(let it=0;it<=360;it++){
 const t=it/120,q=clamp((t-start)*(.53+1.1*v)),y=437-240*q*q*(3-2*q)
 const theta=t*r*tau*(1-.1*m)
 const centers=fruit.map(({x},i)=>({x:x+8*q,y:y+4*(i-2)*(1-q)}))
 let a=centers.map((p,i)=>{let z=theta+(i*.33);for(let k=0;k<72;k++){if(p.y+fruit[i].r*sin(z+k*tau/72)>surface)wet[i][k]=true}
 return {x:p.x+fruit[i].r*cos(z),y:p.y+fruit[i].r*sin(z)}})
 if(!anchors.length&&y<surface-88){
 anchors=centers.map((p,i)=>({x:p.x,y:p.y+fruit[i].r,phase:PI/2-theta+i*.09}))
 anchors.forEach((p,i)=>particles.push(string(p,{x:p.x-6+i*3,y:surface},42+135*m+10*i,3+6*m,false)))
 for(let j=0;j<4;j++){
 const gap=166-fruit[j].r-fruit[j+1].r
 if(m*(1+r*.18)>.047*gap+.17){
 const A={x:centers[j].x+fruit[j].r-3,y:centers[j].y+20},B={x:centers[j+1].x-fruit[j+1].r+3,y:A.y}
 const l=string(A,B,27+32*m,4*m+1.7,true);l.j=j;particles.push(l)
 }}
 }
 anchors.forEach((p,i)=>{const rad=fruit[i].r;p.x=centers[i].x+cos(p.phase+theta)*rad;p.y=centers[i].y+sin(p.phase+theta)*rad})
 for(const line of particles){
 let {p,L,bridge}=line
 if(bridge){const i=line.j;line.a.y=y+28*sin(theta);line.b.y=y+25*sin(theta+.34)
 line.a.x=centers[i].x+fruit[i].r-6;line.b.x=centers[i+1].x-fruit[i+1].r+6}
 const stretch=hypot(line.a.x-line.b.x,line.a.y-line.b.y)/(14*L)
 if(line.cut<0&&stretch>1.05+.42*m){line.cut=8}
 const before=p.map(o=>[o.x,o.y])
 p.forEach(o=>{o.x+=o.vx;o.y+=o.vy+.115})
 for(let pass=0;pass<10;pass++){
 for(let j=0;j<14;j++){
 if(line.cut===j)continue
 const a=p[j],b=p[j+1],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.001
 const c=.48*Math.max(0,1-L/d)
 a.x+=dx*c;a.y+=dy*c;b.x-=dx*c;b.y-=dy*c
 }
 for(const o of p)for(let i=0;i<5;i++){
 const dx=o.x-centers[i].x,dy=o.y-centers[i].y,d=hypot(dx,dy)||.01
 if(d<fruit[i].r){o.x=centers[i].x+dx*fruit[i].r/d;o.y=centers[i].y+dy*fruit[i].r/d}
 }
 p[0].x=line.a.x;p[0].y=line.a.y;p[14].x=line.b.x;p[14].y=line.b.y
 }
 p.forEach((o,i)=>{o.vx=(o.x-before[i][0])*(.976-m*.04);o.vy=(o.y-before[i][1])*(.976-m*.04)})
 line.width=line.w/Math.max(1,stretch*1.25)
 }
 const count=particles.filter(s=>!s.bridge&&s.cut<0).length
 peak=Math.max(peak,count?surface-y-78:0)
 if(it%2===0)frames.push({theta,centers,wet:wet.map(a=>a.slice()),count,peak,phase:t<start?'转动裹糖':q===1?'提起检查':'收串',lines:particles.map(l=>({p:l.p.map(o=>[o.x,o.y]),cut:l.cut,w:l.width,bridge:l.bridge}))})
 }
 return frames
}
function ellipse(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()}
function stroke(points,w,c){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();points.forEach(v=>g.lineTo(...v));g.stroke()}
function shade(y,u,colors){let a=g.createLinearGradient(0,y,0,u);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
let frames,frame=0,run=false,speed=1,anim,clock
function draw(n){
 frame=n;const f=frames[n];g.fillStyle=shade(0,540,['#291319','#591d14','#160f0e']);g.fillRect(0,0,1040,650)
 for(let i=0;i<44;i++)ellipse(520+538*cos(i*5),200+166*sin(i*17),14+i%7*3,14+i%7*3,i%4?'#ffac5322':'#fff5b434')
 ellipse(512,628,625,257,'#83503c');ellipse(512,637,615,254,'#241715')
 stroke([[42,f.centers[0].y-2],[1044,f.centers[4].y+4]],15,'#86502c');stroke([[42,f.centers[0].y-4],[1044,f.centers[4].y+2]],8,'#f8cb86')
 for(const [i,{x,y}] of f.centers.entries()){
 const r=fruit[i].r,z=f.theta+i*.33
 const gr=g.createRadialGradient(x-r*.3,y-r*.5,1,x,y,r)
 ;['#ff7143','#db2716','#aa0c08','#4b0306','#80130a'].forEach((c,k)=>gr.addColorStop(k/4,c))
 ellipse(x,y,r,r,gr)
 g.save();g.translate(x,y);g.rotate(z)
 for(let k=1;k<72;k++){let d=Math.sqrt(k/72)*r*.94;ellipse(cos(k*2.399)*d,sin(k*2.399)*d,1.1,1.9,'#ffb574aa')}
 ellipse(0,54,11,8,'#520f08');ellipse(0,55,6,4,'#351304')
 g.lineWidth=7;g.lineCap='round'
 for(let j=0;j<72;j++){if(!f.wet[i][j])continue;g.beginPath();g.arc(0,0,r+2,(j-.5)*tau/72,(j+.56)*tau/72);g.strokeStyle='#ffbf46d6';g.stroke()}
 g.restore();g.save();g.translate(x,y);g.rotate(-.65)
 ellipse(4,-r*.71,22,7,'#ffdeb9ba');ellipse(-2,-r*.75,11,3,'#fffbd5');ellipse(34,-r*.56,5,4,'#ffd49ba6')
 g.beginPath();g.arc(0,0,r*.94,.25,1.31);g.lineWidth=3;g.strokeStyle='#ffb25f';g.stroke();g.restore()
 }
 for(const l of f.lines)for(const part of l.cut<0?[l.p]:[l.p.slice(0,l.cut+1),l.p.slice(l.cut+1)]){
 stroke(part,l.w*2.1,'#b84d0a');stroke(part,l.w*1.55,'#f6a11f');stroke(part,l.w*.57,'#fff7a3')
 if(l.cut>0){const q=part[0]===l.p[0]?part.at(-1):part[0];ellipse(q[0],q[1],l.w*1.44,l.w*1.9,'#ffbc33')}
 if(l.bridge&&n>136){g.strokeStyle='#ff5649';g.lineWidth=3;g.strokeRect(l.p[7][0]-29,f.centers[1].y-52,58,118)}
 }
 g.fillStyle=shade(461,616,['#ffd169','#ab3c08','#e78314','#61301b'])
 g.beginPath();g.moveTo(0,surface);for(let k=0;k<=1040;k+=4)g.lineTo(k,surface+sin(k*.037+n*.05)*2);g.lineTo(1040,650);g.lineTo(0,650);g.fill()
 for(let i=0;i<124;i++)ellipse((i*139.7)%1040,470+130*(i%19)/19,3+sin(i+n*.04)*2,2,'#fff3a35e')
 for(let i=0;i<5;i++)ellipse(f.centers[i].x,465,34+4*sin(n*.1),2,'#fffeafbd')
 ellipse(520,820,860,246,'#381d16');ellipse(520,838,865,251,shade(580,650,['#ffca80','#825037','#291813']))
 $('#seek').value=n;$('#step').textContent=f.phase;$('#time').textContent=(n/60).toFixed(2)+' s'
 const coverage=Math.round(f.wet.flat().filter(Boolean).length/3.6),bridges=f.lines.filter(l=>l.bridge&&l.cut<0).length
 $('#read').textContent='已裹 '+coverage+'%　·　连锅糖丝 '+f.count+' 条　·　果间黏连 '+bridges+' 处'+(n===180?'。'+(coverage<100?'有一面没蘸全。':bridges?'试试换一锅稀一点的。':f.count?'还有糖丝牵着。':'整圈都裹到了，果子之间没有牵丝。'):'')
}
function stop(){cancelAnimationFrame(anim);run=false;$('#play').textContent='播放'}
function play(){stop();if(frame===180)frame=0;run=true;clock=performance.now()-frame*1000/(60*speed);$('#play').textContent='暂停'
 const tick=t=>{draw(Math.max(0,Math.min(180,Math.floor((t-clock)*.06*speed))));if(frame===180)stop();else anim=requestAnimationFrame(tick)}
 anim=requestAnimationFrame(tick)}
function update(){stop();ui.forEach((u,i)=>$('label:nth-of-type('+(i+1)+') output').textContent=i===1?(u.value/100).toFixed(2)+' 圈/秒':u.value+' / 100')
 frames=simulate(...ui.map(x=>x.value/100));draw(frame)}
function preset(a){a.forEach((v,i)=>ui[i].value=v);frame=0;update();play()}
$('#bad').onclick=()=>preset([100,24,41]);$('#good').onclick=()=>preset([48,90,33]);$('#sticky').onclick=()=>preset([74,109,95])
ui.forEach(i=>i.oninput=update);$('#run').onclick=()=>{frame=0;play()};$('#play').onclick=()=>run?stop():play()
$('#slow').onclick=()=>{speed=speed===1?.35:1;$('#slow').textContent=speed===1?'慢放':'常速';if(run)play()}
$('#seek').oninput=e=>{stop();draw(+e.target.value)};frame=73;update()
