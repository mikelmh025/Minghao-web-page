'use strict';
const $=id=>document.getElementById(id);
const pages=Array.from(document.querySelectorAll('.page'));
const contents=$('toc');
const field=contents.querySelector('input');
let current=0;
function showPage(){
  current=Math.max(0,pages.findIndex(p=>'#'+p.id===location.hash));
  pages.forEach((p,i)=>{
    p.hidden=i!==current;
    p.querySelectorAll('video').forEach(video=>{
      if(p.hidden)video.pause();
      else if(video.dataset.film && !video.hasAttribute('src')){
        video.preload='metadata';
        video.src=video.dataset.film;
        video.onerror=()=>{
          video.parentElement.querySelector('.network').textContent='Stream unavailable. Open the linked project page or reconnect and reload.';
        };
      }
    });
  });
  $('counter').textContent=(current+1)+' / '+pages.length;
  $('prev').disabled=current===0;
  $('next').disabled=current===pages.length-1;
  document.body.classList.add('ready');
  window.scrollTo(0,0);
}
function go(n){
  if(!pages[n])return;
  history.replaceState(null,'','#'+pages[n].id);
  showPage();
}
window.addEventListener('hashchange',showPage);
window.addEventListener('load',()=>{ if(location.hash) window.scrollTo(0,0); });
$('prev').onclick=()=>go(current-1);
$('next').onclick=()=>go(current+1);
$('theme').onclick=()=>document.body.classList.toggle('dark');
const items=Array.from(contents.querySelectorAll('li'));
const viewer=$('viewer');
for(const link of document.querySelectorAll('figure a:has(img)')){
  link.title='Enlarge figure';
  link.addEventListener('click',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    const source=link.querySelector('img'),large=viewer.querySelector('img');
    large.src=source.src;
    large.alt=source.alt;
    viewer.querySelector('span').textContent=source.alt;
    viewer.showModal();
  });
}
viewer.onclick=e=>{if(e.target===viewer||e.target.tagName==='IMG')viewer.close();};
const filters=Array.from(contents.querySelectorAll('[data-filter]'));
let filter='';
function setFilter(value){
  filter=value;
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)));
  field.oninput();
  contents.scrollTop=0;
}
filters.forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
items.forEach((item,i)=>{
  item.value=i+1;
  const p=pages[i],kind=p.querySelector('video')?'Video':p.querySelector('.lab')?'Lab':p.querySelector('img')?'Figure':'';
  if(kind){
    const hint=document.createElement('small');
    hint.textContent=kind;
    item.querySelector('a').appendChild(hint);
  }
});

field.oninput=()=>{
  const terms=field.value.toLowerCase().trim().split(/\s+/);
  items.forEach((item,i)=>item.hidden=(filter && !pages[i].querySelector(filter))||!terms.every(t=>pages[i].textContent.toLowerCase().includes(t)));
  contents.querySelector('p').hidden=items.some(i=>!i.hidden);
};
items.forEach((item,i)=>item.querySelector('a').onclick=e=>{
  e.preventDefault();contents.close();go(i);
});
field.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    e.preventDefault();
    items.find(i=>!i.hidden)?.querySelector('a').click();
  }
});
function openContents(){
  field.value='';setFilter('');
  items.forEach((item,i)=>item.querySelector('a').setAttribute('aria-current',i===current?'page':'false'));
  contents.showModal();field.focus();
  contents.scrollTop=Math.max(0,items[current].offsetTop-contents.clientHeight/2);

}
$('contents').onclick=openContents;
document.addEventListener('keydown',e=>{
  if(viewer.open||contents.open||e.metaKey||e.altKey||e.ctrlKey||e.target.closest('video,input,select,textarea'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown')go(current+1);
  else if(e.key==='ArrowLeft'||e.key==='PageUp')go(current-1);
  else if(e.key==='Home')go(0);
  else if(e.key==='End')go(pages.length-1);
  else if(['/','t','g'].includes(e.key.toLowerCase()))openContents();
  else if(e.key.toLowerCase()==='d')$('theme').click();
  else return;
  e.preventDefault();
});
let touch;
document.addEventListener('touchstart',e=>{
  touch=e.touches.length===1&&!e.target.closest('video,input,button,select,dialog,a,.lab')?e.touches[0]:null;
},{passive:true});
document.addEventListener('touchend',e=>{
  if(!touch||viewer.open||contents.open)return;
  const dx=e.changedTouches[0].clientX-touch.clientX;
  const dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))go(current+(dx>0?-1:1));
  touch=null;
},{passive:true});
showPage();
const val=id=>Number($(id).value);
const text=(x,y,t,anchor='start',color='ink')=>`<text x="${x}" y="${y}" font-size="15" fill="var(--${color})" text-anchor="${anchor}">${t}</text>`;
const rect=(x,y,w,h,c='accent')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--${c})"/>`;
function bars(id,items,limit){
  const scale=limit||Math.max(1,...items.map(x=>x[1]));
  $(id).innerHTML=items.map(([label,n,suffix],i)=>{
    const y=14+i*145/items.length;
    return text(6,y+12,label)+text(474,y+12,suffix,'end')+rect(6,y+22,468,13,'rule')+rect(6,y+22,468*n/scale,13,i===1?'second':'accent');
  }).join('');
}
function lab(id,fn){
  if(!$(id))return;
  const box=$(id).closest('.lab');
  function update(){
    for(const range of box.querySelectorAll('input'))range.previousElementSibling.textContent=range.value;
    box.querySelector('.answer').textContent=fn();
  }
  box.addEventListener('input',update);
  box.addEventListener('change',update);
  update();
}
lab('context',()=>{
  const rows=['01  Load test fixture','02  ERROR missing unit: kg','03  Record mismatch','04  Retry scoring','05  Reset output','06  Start check','07  Parse output','08  No score returned','09  Save log','10  Retry limit','11  Stop worker','12  Task failed'];
  const kept=rows.slice(-val('context'));
  if($('memory').value==='focus'&&!kept.includes(rows[1]))kept[0]=rows[1];
  $('trace').textContent=kept.join('\n');
  return kept.includes(rows[1])?'The unit error is visible to the next attempt.':'The next attempt only sees the aftermath.';
});
lab('passes',()=>{
  const n=val('passes'),m=n/8;
  let html=rect(6,84,468,1,'soft');
  for(let i=0;i<8;i++){
    const v=(i<n?1:0)-m,x=12+58*i;
    html+=rect(x,84-Math.max(v,0)*78,44,Math.abs(v)*78,v>0?'accent':'second');
    html+=text(x+22,v>=0?105:74,i<n?'Pass':'Fail','middle');
  }
  $('advantages-plot').innerHTML=html;
  return n===0||n===8?'All eight relative rewards are zero.':'Passing attempts get +'+(1-m).toFixed(3)+'. Failing attempts get −'+m.toFixed(3)+'.';
});
lab('share',()=>{
  const f=val('share')/100,t=1-f+f/val('speed');
  bars('speed-plot',[['Original step',1,'100%'],['Revised step',t,(100*t).toFixed(1)+'% of original']],1);
  return 'The complete step runs '+(1/t).toFixed(2)+'× as fast.';
});
lab('gen',()=>{
  const arr=[['Rollout',60*val('workers')/val('gen')],['Verify',10],['Train',60/val('train')]];
  bars('pipe-plot',arr.map(([k,n])=>[k,n,n.toFixed(1)+' batches/min']));
  const min=Math.min(...arr.map(a=>a[1]));
  return 'Limit of '+min.toFixed(1)+' batches/min · '+arr.filter(a=>a[1]===min).map(a=>a[0]).join(' and ');
});
lab('hours',()=>{
  const budget=val('hours')*48,run=val('trial'),test=val('check');
  const a=Math.floor(budget/(run+test)),b=Math.floor(budget/(run/2+test));
  bars('budget-plot',[['A · Baseline',a,a+' checks'],['B · Faster runs',b,b+' checks']]);
  return (b-a)+' additional candidates can be checked. Final evaluation keeps '+(val('hours')*12)+' GPU-min.';
});
lab('tries',()=>{
  const p=val('falsewin')/100,n=val('tries'),v=1-(1-p)**n;
  bars('luck-plot',[['One attempt',p,(p*100).toFixed(0)+'%'],['At least one in '+n,v,(v*100).toFixed(1)+'%']],1);
  return 'Chance of no false wins across the search is '+((1-v)*100).toFixed(1)+'%.';
});
lab('prior',()=>{
  const p=val('prior')/100,likelihood={none:.5,yes:.9,no:.1}[$('peek').value];
  const q=p*likelihood/(p*likelihood+(1-p)*(1-likelihood));
  bars('belief-plot',[['Barrier present before reading',p,(p*100).toFixed(0)+'%'],['Barrier present after reading',q,(q*100).toFixed(1)+'%']],1);
  return 'The two possible outcomes carry '+(100*q).toFixed(1)+'% and '+(100*(1-q)).toFixed(1)+'% probability.';
});
lab('camera',()=>{
  const shift=z=>-200*val('camera')/z;
  $('parallax-plot').innerHTML=rect(240,8,1,150,'rule')+[['Near',val('depth')],['Far',400]].map(([k,z],i)=>{
    const v=shift(z),y=53+i*80,c=i?'second':'accent';
    return text(8,y-25,k+' · '+z+' cm')+text(472,y-25,v.toFixed(1)+' px','end')+rect(240+Math.min(0,v),y-1,Math.abs(v),2,c)+`<circle cx="${240+v}" cy="${y}" r="9" fill="var(--${c})"/>`;
  }).join('');
  return 'Projected separation is '+Math.abs(shift(val('depth'))-shift(400)).toFixed(1)+' pixels.';
});
lab('frame',()=>{
  const i=val('frame'),action=$('barrier').value;
  const ctx=$('rollout').getContext('2d');
  ctx.clearRect(0,0,1024,388);
  ['on',action].forEach((key,j)=>{
    const d=sceneP23[key];
    ctx.save();ctx.translate(j*520,0);
    ctx.fillStyle='#2aa28d';ctx.fillRect(0,0,504,388);
    ctx.scale(504/256,388/192);ctx.translate(0,-31);
    ctx.lineCap='round';ctx.lineJoin='round';
    function path(points,color,w,dash=[]){
      ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=w;
      points.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
    }
    if(d.rail)path(d.rail.slice(0,2),'#eca653',2*d.rail[2]);
    path(d.ref.slice(0,16),'#144e49',2.4);
    path(d.pred,'#fff',2.1,[1,5]);
    path(d.ref.slice(15,i+1),'#fff',2.2);
    ctx.beginPath();ctx.arc(...d.ref[i],6.4,0,Math.PI*2);ctx.fillStyle='#ffda45';ctx.fill();
    ctx.lineWidth=1;ctx.strokeStyle='#6d590e';ctx.stroke();
    ctx.restore();
  });
  const dist=Math.hypot(...sceneP23.on.ref[i].map((x,k)=>x-sceneP23[action].ref[i][k]));
  return 'Left · Original     /     Right · '+$('barrier').selectedOptions[0].text+'     /     Separation '+dist.toFixed(1)+' px at '+((i-15)/30).toFixed(2)+' s';
});
lab('scenario',()=>{
  const a=sceneP23.on,b=sceneP23[$('scenario').value],t=val('at');
  const diff=(a,b)=>a.map((x,i)=>x-b[i]),norm=p=>Math.hypot(...p);
  const pred=diff(b.pred[t],a.pred[t]),ref=diff(b.ref[t+15],a.ref[t+15]);
  const e=norm(diff(pred,ref)),naive=norm(ref),position=norm(diff(b.pred[t],b.ref[t+15]));
  bars('errors-plot',[['Edited position error',position],['Edit effect error',e],['Reuse original path · effect error',naive]].map(([k,n])=>[k,n,n.toFixed(2)+' px']));
  return 'The simulated edit changes position by '+naive.toFixed(2)+' px after '+(t/30).toFixed(2)+' s.';
});
lab('chunk',()=>{
  const k=val('chunk'),g=val('gain')/100;
  let x=0,u=0,pts=['16,143'],s=rect(16,30,448,1,'soft')+text(461,21,'Goal','end');
  for(let i=0;i<24;i++){
    if(i%k===0){u=(1-x)/8;s+=rect(16+i*18.5,30,1,114,'rule');}
    x+=u*g;
    pts.push((16+(i+1)*18.5)+','+(143-x*113));
  }
  $('reach-plot').innerHTML=s+'<polyline points="'+pts.join(' ')+'" fill="none" stroke="var(--accent)" stroke-width="3"/>'+text(16,164,'Start')+text(460,164,'24 actions','end');
  return Math.ceil(24/k)+' planning calls · '+(Math.abs(1-x)*100).toFixed(2)+'% of the initial distance left.';
});

// Worked examples for the research lectures.
const pct=n=>(n*100).toFixed(1)+'%';
function fractionBars(id,pairs){
  bars(id,pairs.map(([label,x])=>[label,x,pct(x)]),1);
}
lab('seconds',()=>{
  const frames=24*val('seconds')/val('stride'),sites=(val('side')/16)**2;
  const tokens=frames*sites,full=tokens**2,split=tokens*(frames+sites);
  const count=x=>x.toLocaleString('en-US');
  bars('tokens-plot',[['Joint scores',full,count(full)],['Factorized scores',split,count(split)]]);
  return count(tokens)+' tokens · '+(full/split).toFixed(1)+'× as many pairs for joint attention per head.';
});
lab('mix',()=>{
  const g=val('discount')/100,l=val('mix')/100;
  const one=1+g*2,two=1+g*val('bias'),target=one*(1-l)+l*two;
  const items=[['Bootstrap',one],['Two steps',two],['λ-return',target]];
  bars('return-plot',items.map(([k,x])=>[k,x+4,x.toFixed(2)]),13);
  return 'Mixed target '+target.toFixed(2)+' · Change from a correct second reward '+(g*l*(val('bias')-3)).toFixed(2);
});
lab('opacity-input',()=>{
  const t1=Math.exp(-val('opacity-input')/10),t2=Math.exp(-val('rear')/10);
  fractionBars('opacity-plot',[['Near',1-t1],['Far',t1*(1-t2)],['Background',t1*t2]]);
  return 'Far color gradient '+(t1*(1-t2)).toFixed(4)+' per channel.';
});
lab('bins-input',()=>{
  const span=val('span'),cmd=val('cmd'),bins=val('bins-input'),step=2*span/bins;
  const index=Math.max(0,Math.min(bins-1,Math.floor((cmd+span)/step)));
  const x=(index+.5)*step-span,clip=Math.max(0,Math.abs(cmd)-span);
  const err=Math.abs(x-cmd);
  bars('bins-plot',[['Total error',err,err.toFixed(3)+' mm'],['Outside range',clip,clip+' mm']]);
  return 'Bin '+index+' (zero-based) · Decoded '+x.toFixed(3)+' mm · Half-bin '+(step/2).toFixed(3)+' mm';
});
lab('gap',()=>{
  const p=1/(1+10**(-val('gap')/400)),delta=val('kfactor')*(val('outcome')-p);
  fractionBars('elo-plot',[['Expected A score',p],['Observed score',val('outcome')]]);
  return 'A changes by '+delta.toFixed(2)+' points. New rating gap '+(val('gap')+2*delta).toFixed(2)+'.';
});
lab('probRatio',()=>{
  const sign=val('advSign'),hi=1+val('clipHigh')/100,r=val('probRatio')/100;
  const score=v=>Math.min(sign*v,sign*Math.min(hi,Math.max(.8,v)));
  const x=v=>20+(v-.3)*275,y=v=>sign>0 ? 150-(v-.3)*72 : 34+(-v-.3)*72;
  const line=(a,b,c,d,ink)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="var(--'+ink+')" stroke-dasharray="4 4"/>';
  const path=[.3,.8,hi,1.9].map(v=>x(v)+','+y(score(v))).join(' ');
  $('clip-plot').innerHTML=line(20,y(.3*sign),460,y(1.9*sign),'soft')+
    [.8,hi].map(v=>line(x(v),25,x(v),148,'soft')+text(x(v),166,v.toFixed(2),'middle')).join('')+
    '<polyline points="'+path+'" stroke="var(--accent)" fill="none" stroke-width="3"/>'+
    '<circle cx="'+x(r)+'" cy="'+y(score(r))+'" r="6" fill="var(--second)"/>'+
    text(15,18,'Surrogate · higher ↑')+text(466,166,'ρ','end');
  return 'ρ = '+r.toFixed(2)+' · Raw '+(r*sign).toFixed(2)+' · Surrogate '+score(r).toFixed(2)+(score(r)<r*sign?' · Clipped':' · Unclipped');
});
lab('shortLen',()=>{
  const w=val('longLen')/(val('shortLen')+val('longLen'));
  fractionBars('length-plot',[['B · sequence average',.5],['B · token average',w]]);
  return 'Sequence average 0 · Token average '+(1-2*w).toFixed(3);
});
lab('easyShare',()=>{
  const w=val('easyShare')/100,g=val('attempts'),keep=p=>1-p**g-(1-p)**g;
  const easy=w*keep(.99),total=easy+(1-w)*keep(.5);
  fractionBars('retain-plot',[['Easy share before',w],['Easy share after',easy/total],['All groups retained',total]]);
  return 'Expected '+(g/total).toFixed(1)+' completions per retained group.';
});
lab('outlier',()=>{
  const n=val('batch'),ess=w=>(n-1+w)**2/(n-1+w*w);
  const a=ess(val('outlier')),b=ess(Math.min(val('outlier'),2));
  bars('ess-plot',[['Raw ESS',a,a.toFixed(2)],['Capped ESS',b,b.toFixed(2)]],n);
  return 'Raw effective size is '+pct(a/n)+' of the batch.';
});
lab('setup',()=>{
  const cost=val('setup'),cent=val('saving'),total=val('volume')*cent/100;
  bars('payback-plot',[['Search cost',cost,'$'+cost],['Gross savings',total,'$'+total]]);
  return 'Break-even at '+Math.ceil(cost*100/cent)+' runs · Net '+(total<cost?'−':'')+'$'+Math.abs(total-cost).toFixed(2);
});
lab('velocity',()=>{
  const v=val('velocity'),dt=1/val('stepHz'),trial=-6+v*dt;
  const hit=trial>=-4,overlap=Math.abs(trial)<=4;
  const exact=hit?-4-(trial+4)*val('bounce')/100:trial;
  const x=pos=>250+5*pos;
  const ball=(pos,y,color)=>'<circle cx="'+x(pos)+'" cy="'+y+'" r="20" fill="var(--'+color+')" opacity=".86"/>';
  const row=(pos,y,name,color)=>text(5,y-29,name)+text(472,y-29,pos.toFixed(1)+' px','end')+
    rect(52,y,390,1,'rule')+rect(249,y-24,2,48,'ink')+ball(pos,y,color)+
    '<circle cx="'+x(-6)+'" cy="'+y+'" r="20" fill="none" stroke="var(--ink)" stroke-dasharray="3,4"/>';
  $('impact-plot').innerHTML=row(trial,49,'Trial endpoint','second')+row(exact,135,'Time of impact solver','accent');
  return !hit?'No collision in this step.':('Contact at '+(2000/v).toFixed(2)+' ms. '+(overlap?'The endpoint test detects overlap.':'The endpoint test misses the rail.'));
});
