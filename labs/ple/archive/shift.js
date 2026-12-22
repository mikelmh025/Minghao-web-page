'use strict';
const $=id=>document.getElementById(id),letters='ABCD';
let phase=0,selection=1,locked=null,active=0,trial=null;
const edits=new Map(),seen=new Set();
const count=(rs,k)=>results(rs,k)+' / '+rs.length;
const answer=i=>edits.has(i)?edits.get(i):applyRule(fresh[i],locked);
const grade=(v,r)=>'<b class="'+(v===r.gold?'green':'red')+'">'+v+(v===r.gold?' ✓':' ×')+'</b>';
const link=(i,label)=>'<button data-id="'+i+'">'+label+'</button>';
const lead=[
 ['给下一班留一句话','要录的是<b>原版首次公映年</b>。旧馆有三卷已经核验的记录，你只能带走一条规则。'],
 ['换馆了，规则还管用吗？','新馆有六卷。核对<b>片号和事件</b>，最多改两卷。没有同片号资料明确证明原版首次公映，就填「待考」。'],
 ['这句话帮了多少忙？','对照原规则、交班规则和人工复核。下方可以重新试算，<b>交班成绩不变</b>。']
];
function openReel(i,scroll){
 active=i;if(phase===1)seen.add(i);render();
 if(scroll&&innerWidth<=810)document.querySelector('.case').scrollIntoView({block:'start'});
}
function caseView(){
 const rs=phase?fresh:old,r=rs[active];
 $('site').textContent=(phase?'海岬馆':'城南馆')+'　'+r.id;
 $('tabs').innerHTML=rs.map((a,i)=>{
  let status=phase===1?(edits.has(i)?'changed':seen.has(i)?'seen':''):phase===2&&applyRule(a,trial)!==a.gold?'wrong':'';
  return '<button data-id="'+i+'" title="'+a.name+'" aria-pressed="'+(i===active)+'" class="'+status+'">0'+(i+1)+'</button>';
 }).join('');
 $('desk').innerHTML=table(r,phase===2);
 if(phase===2){
  const candidates=[r.year,applyRule(r,trial),answer(active)];
  const bad=v=>v!==r.gold&&candidates.includes(v);
  if(bad(r.year))$('desk').querySelector('.label strong').classList.add('incorrect');
  $('desk').querySelectorAll('article').forEach((card,i)=>{
   const d=r.docs[i];
   if(d.ref===r.id&&d.desc.startsWith('原版首次公映'))card.querySelector('.desc').classList.add('confirmed');
   else if(bad(d.date)&&d.ref===r.id)card.querySelector('.desc').classList.add('incorrect');
  });
 }
 const desc=r.docs.map(d=>d.ref+' · '+d.kind+'　'+d.date+'　'+d.desc).join('<br>');
 const trans='<details><summary>查看纸档文字</summary><p>'+desc+'</p></details>';
 if(phase===0){
  $('evidence').innerHTML='<div class="meta"><span>原规则　'+grade(r.year,r)+'</span><span>试选 '+letters[selection]+'　'+grade(applyRule(r,selection),r)+'</span><span>核验　<b>'+r.gold+'</b></span></div><p>'+r.note+'</p>'+trans;
 }else if(phase===1){
  $('evidence').innerHTML='<div class="meta"><b>《'+r.name+'》</b><span>规则填入　'+applyRule(r,locked)+'</span><span>当前记录　<b class="green">'+answer(active)+'</b></span></div><p>'+desc+'</p>';
 }else{
  $('evidence').innerHTML='<div class="meta"><span>原规则　'+grade(r.year,r)+'</span><span>试算 '+letters[trial]+'　'+grade(applyRule(r,trial),r)+'</span><span>交卷　'+grade(answer(active),r)+'</span></div><p><b>核验　'+r.gold+'　</b>'+r.note+'</p><small class="legend">红框标出误导线索，绿框标出同片号的首映证据。</small>'+trans;
 }
}
function first(){
 return '<div class="kicker">01　/　交班前</div><h2>哪条规则值得带走？</h2><p>上一班照抄盒盖，只答对了 1 卷。点开旧卷看错例，再替下一班选一句话。右侧数字是旧馆成绩。</p><div class="rules">'+rules.map(([name,text],i)=>'<button class="rule" data-rule="'+i+'" aria-pressed="'+(selection===i)+'"><span class="letter">'+letters[i]+'</span><div><b>'+name+'</b><small>'+text+'</small></div><em>'+results(old,i)+'/3</em></button>').join('')+'</div><button class="primary" id="lock">锁定规则 '+letters[selection]+'，交给下一班 →</button><p class="hint">只传这句话。交班后才会打开新馆资料。</p>';
}
function second(){
 const r=fresh[active],pendingIds=fresh.map((_,i)=>i).filter(i=>!seen.has(i));
 return '<div class="row"><div class="kicker">02　/　新馆值班</div><span>已查看 '+seen.size+' / 6</span></div><div class="ticket"><b>交班条　'+letters[locked]+'</b><p>'+rules[locked][1]+'</p></div><h2>这卷应该怎么录？</h2><p>首映单也可能装错了盒。只认同片号、写明原版首次公映的证据，单据名称不限。</p><div class="pair">'+options(r).map(v=>'<button class="pick" data-choice="'+v+'" aria-pressed="'+(answer(active)===v)+'" '+(!edits.has(active)&&edits.size===2&&answer(active)!==v?'disabled':'')+'>'+v+'</button>').join('')+'</div><div class="meta"><span>改动额度　<b>'+edits.size+' / 2</b></span><button id="undo" '+(edits.has(active)?'':'disabled')+'>撤销本卷改动</button></div><div class="actions">'+link((active+5)%6,'← 上一卷')+link((active+1)%6,'下一卷 →')+'</div>'+
 '<button class="primary" id="finish">'+(pendingIds.length?'查看未读卷 0'+(pendingIds[0]+1)+' →':'提交六卷，查看核验结果 →')+'</button><p class="hint">无需改满两卷。再选回原值即可退还额度。</p>';
}
function last(){
 const n=score(fresh,(_,i)=>answer(i));
 const delta=fresh.map((r,i)=>{const before=r.year===r.gold,after=applyRule(r,trial)===r.gold;return before===after?(before?'保留正确':'仍然有误'):after?'改对':'带错'});
 return '<div class="kicker">03　/　交班记录</div><h2>六卷里，你答对了 '+n+' 卷</h2><div class="summary"><div>原规则 A<b>'+count(fresh,0)+'</b></div><div>交班 '+letters[locked]+'<b>'+count(fresh,locked)+'</b></div><div>人工复核后<b>'+n+' / 6</b></div></div><div class="row"><b>换一句话试算</b><select id="trial" aria-label="切换试算规则">'+rules.map(([name],i)=>'<option value="'+i+'" '+(trial===i?'selected':'')+'>'+letters[i]+' · '+name+'</option>').join('')+'</select></div><p class="explain">'+rules[trial][1]+'</p><p>新馆 '+count(fresh,trial)+'，比原规则改对 '+delta.filter(x=>x==='改对').length+' 卷，带错 '+delta.filter(x=>x==='带错').length+' 卷。</p>'+
 fresh.map((r,i)=>'<div class="resultLine '+(active===i?'current':'')+'">'+link(i,'0'+(i+1)+'　'+r.name)+'<span>'+r.year+' → '+applyRule(r,trial)+'</span><b class="'+(applyRule(r,trial)===r.gold?'green':'red')+'">'+delta[i]+'</b></div>').join('')+
 '<p class="hint">点片名核对原件。试算不包含人工改动。</p><button id="reset" class="primary">重开交班簿</button>';
}
function render(){
 $('steps').innerHTML=['旧馆','新馆','复盘'].map((t,i)=>i===phase?'<b>0'+(i+1)+' '+t+'</b>':t).join('<i></i>');
 $('lead').innerHTML='<h1>'+lead[phase][0]+'</h1><p>'+lead[phase][1]+'</p>';
 caseView();$('side').innerHTML=[first,second,last][phase]();
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>openReel(+b.dataset.id,true));
 document.querySelectorAll('[data-rule]').forEach(b=>b.onclick=()=>{selection=+b.dataset.rule;render()});
 if(phase===0)$('lock').onclick=()=>{locked=selection;phase=1;openReel(0);scrollTo(0,0)};
 if(phase===1){
  for(const b of document.querySelectorAll('[data-choice]'))b.onclick=()=>{
   const v=Number(b.dataset.choice)||pending;
   if(v===applyRule(fresh[active],locked))edits.delete(active);
   else if(edits.size<2||edits.has(active))edits.set(active,v);
   render();
  };
  $('undo').onclick=()=>{edits.delete(active);render()};
  $('finish').onclick=()=>{
   const next=fresh.findIndex((_,i)=>!seen.has(i));
   if(next>=0){openReel(next,true);return}
   phase=2;trial=locked;
   const miss=fresh.findIndex(r=>applyRule(r,locked)!==r.gold);openReel(Math.max(0,miss));scrollTo(0,0);
  };
 }
 if(phase===2){
  $('trial').onchange=e=>{trial=+e.target.value;render()};
  $('reset').onclick=()=>{phase=0;selection=1;trial=locked=null;edits.clear();seen.clear();openReel(0);scrollTo(0,0)};
 }
}
render();
