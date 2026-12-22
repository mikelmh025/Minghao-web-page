// Both monitors use one output playhead. The source clock may differ on the left.
const tests=[
 [0,2,'切错跑道','两台都拍全了。左边是五道绿队，右边才是四道橙队。',47],
 [1,0,'交棒被挡','都是四道，也都对准了时间。左边的红旗恰好挡住了两只手。',47],
 [0,1,'切入时跳过 20 帧','从 F29 直接跳到比赛的 F50，交棒前的动作丢了。切回时又重复了 20 帧。',30],
 [1,2,'切入时重复 18 帧','从 F29 退回比赛的 F12。切回时又跳过了 18 帧，漏掉松手的动作。',30]
];
let pair=null,testId=0;
function drawPair(){
 const both=pair.map(e=>source(e,current));
 const items=both.map(s=>load(s.feed,s.frame));
 if(items.some(o=>!o.done))return;
 $('wait').hidden=true;
 const zoom=$('zoom').checked;
 ctx.fillStyle='#0d131c';ctx.fillRect(0,0,1024,576);
 items.forEach(({im},i)=>{
  const s=both[i],x=i*512;
  if(zoom)ctx.drawImage(im,120,0,768,576,x,96,512,384);
  else ctx.drawImage(im,x,144,512,288);
  const tag=$(i?'posRight':'posLeft');
  tag.textContent='CAM '+pad(s.camera)+'  ·  比赛 '+F(s.frame);
 });
 const on=current>=IN&&current<OUT;
 const gap=pair[0].shift;
 const jump=gap&&((current>=IN&&current<=IN+4)||(current>=OUT&&current<=OUT+4));
 if((!gap&&on)||jump||(gap&&on)){
  const top=zoom?100:149,hh=zoom?376:278;
  let rect=[5,top,502,hh];
  if(both[0].feed===3&&flagBoxes[3][current]){
   const [x,y,w,h]=flagBoxes[3][current];
   if(!zoom)rect=[x/2,144+y/2,w/2,h/2];
  }
  ctx.lineWidth=5;ctx.strokeStyle='#ff3748';ctx.strokeRect(...rect);
 }
 ctx.fillStyle='#f6f9ff';ctx.fillRect(511,0,2,576);
 $('mismatch').hidden=!jump;
 if(jump){const n=on?gap:-gap;$('mismatch').textContent=(n>0?'跳过 ':'重复 ')+Math.abs(n)+' 帧'}
 $('counter').textContent=F(current)+' / 95';
 $('cursor').style.left=(current+.5)/N*100+'%';$('scrub').value=current;
 for(let i=1;i<=8;i++)for(const e of pair){const s=source(e,(current+i)%N);load(s.feed,s.frame)}
}
function comparison(n,preserve=false){
 if(voice)voice.pause();
 testId=n;const [c,bad,title,why,key]=tests[n],ed=edits(cases[c]);
 pair=[ed[bad],ed.find(a=>a.ok)];
 document.body.classList.add('comparing');
 $('pairTitle').textContent=title;
 $('pairNote').textContent=why;
 $('pairButtons').innerHTML=tests.map((t,i)=>'<button data-test="'+i+'" class="choice" aria-pressed="'+(i===n)+'"><span class="key">0'+(i+1)+'</span><b>'+t[2]+'</b></button>').join('');
 for(const btn of document.querySelectorAll('[data-test]'))btn.onclick=()=>comparison(+btn.dataset.test);
 $('pairStats').innerHTML=pair.map((e,i)=>'<div class="stat"><span class="'+(i?'green':'red')+'">'+(i?'GOOD':'BAD')+'</span>CAM '+pad(e.camera)+'　'+F(e.start)+'–'+F(e.end)+'</div>').join('');
 $('pairJump').textContent='定格 '+F(key)+' · '+(key===30?'切入':key===66?'切回':'交棒');
 $('pairJump').onclick=()=>go(key);
 $('jumps').hidden=false;
 $('insert').className='';$('insert').textContent='同步对照';
 $('elabel').textContent='两边共用播出时间线';
 go(preserve?current:key);
}
$('compareOpen').onclick=()=>comparison(stage===2?round:0);
$('pairExit').onclick=()=>{
 pair=null;document.body.classList.remove('comparing');
 show(view,stage===2?47:32);
};
$('zoom').onchange=draw;
startRound(0);
if(document.body.dataset.compare==='true'||location.hash==='#compare')comparison(0);
