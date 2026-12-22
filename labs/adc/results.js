const tasks = [
  ['Label noise detection · F1 ↑',
   'Which labels look wrong? Simi-Feat reached 0.5721 F1 on a subset of 20,000 examples. After curation, the estimated fraction of incorrect labels fell from 22.2% to 10.7%.',
   'Table 3 · F1 ranges from 0 to 1. The positive class is an incorrect label.',
   {'CORES':.4793,'Confident Learning':.4352,'Deep k-NN':.3991,'Simi-Feat':.5721}],
  ['Learning with noisy labels · Accuracy ↑',
   'How well can a classifier learn from imperfect training labels? Positive label smoothing reached 81.94% on the full benchmark. Cross-entropy reached 74.76%.',
   'Table 4 · Correct predictions divided by all clean test examples, full Clothing-ADC. The paper separately reports a smaller training set.',
   {'Cross-entropy':74.76,'Backward':77.51,'Forward':78.45,'Positive LS':81.94,'Negative LS':78.65,'Peer Loss':78.58,'f-Div':77.43,'DivideMix':77,'JoCoR':78.47,'Co-teaching':80.49,'LogitClip':77.85,'TaylorCE':81.87}],
  ['Long-tailed learning · Worst-class accuracy ↑',
   'What happens to the least accurate class when the largest class has 100 times as many examples as the smallest? Balanced Softmax reached 50.60%. Plain cross-entropy reached 0%.',
   'Table 5 · Clothing-ADC CLT, imbalance ratio 100, δ → ∞. Mean accuracy within the worst-performing class.',
   {'Cross-entropy':0,'Focal':13.44,'LDAM':15.69,'Balanced Softmax':50.60,'Logit adjustment':43.26,'Post-hoc':3.81,'Drops':32.43}]
];

// Counts from the v3 archive joined to the curated subset by seven-digit ID.
const classes = [
  ["Vest", 85922, 54366],
  ["Underwear", 86149, 52637],
  ["Suit", 85516, 50583],
  ["Windbreaker", 85680, 50506],
  ["Shawl", 85250, 49657],
  ["Jacket", 84639, 48187],
  ["Sweater", 85353, 46653],
  ["Hoodie", 85711, 45340],
  ["Dress", 84985, 43529],
  ["Shirt", 85181, 41272],
  ["Knitwear", 85172, 40236],
  ["T-shirt", 85486, 39297]
];
const byId = id => document.getElementById(id);
const fmt = n => n.toLocaleString('en-US');
const percent = n => (n*100).toFixed(1)+'%';
const select = (buttons, index) => buttons.forEach((b,j) => b.setAttribute('aria-pressed',index===j));

// Upper-left pixels of the eight photographs in the paper's example figure.
const examples = [
  ['Dress','Brown','Velvet','Polka dot',7,50],
  ['Vest','White','Leather','Basketweave',300,50],
  ['T-shirt','Green','Linen','Camouflage',593,50],
  ['Shawl','Lavender','Wool','Lace',885,50],
  ['Shirt','Black','Cotton','Striped',7,353],
  ['Sweater','Yellow','Mohair','Intarsia',300,353],
  ['Jacket','Orange','Denim','Moto',593,353],
  ['Windbreaker','Black','Mesh','Floral',885,353]
];
let index = 0;
function sample(n){
  index=(n+examples.length)%examples.length;
  select([...byId('samples').children],index);
  const [name,color,material,pattern] = examples[index];
  ['category','color','material','pattern'].forEach((k,i)=>byId(k).textContent=examples[index][i]);
  byId('query').textContent='“'+[color,material,pattern,name].join(' ').toLowerCase()+'”';
  byId('count').textContent='0'+(index+1)+' / 08';
}
examples.forEach(([name,color,material,pattern,x,y],i)=>{
  const b=document.createElement('button');
  b.className='sample';
  b.setAttribute('aria-label',[color,material,pattern,name].join(' '));
  b.style.setProperty('--x',-x/229*100+'%');
  b.style.setProperty('--y',-y/229*100+'%');
  b.innerHTML='<img src="../../assets/research/adc.jpg" alt="">';
  b.onclick=()=>sample(i);
  byId('samples').append(b);
});
byId('samples').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  sample([...byId('samples').children].indexOf(e.target)+(e.key==='ArrowRight'?1:-1));
  byId('samples').children[index].focus();
};
function zoom(on){
  const button=byId('zoom');
  button.textContent=on?'Restore size':'Enlarge';
  button.setAttribute('aria-pressed',on);
  byId('samples').classList.toggle('large',on);
}
byId('zoom').onclick=()=>zoom(!byId('samples').classList.contains('large'));
byId('next').onclick=()=>sample(index+1);
byId('prev').onclick=()=>sample(index-1);
sample(0);

function bar(name,ratio,display){
  return '<span>'+name+'</span><i style="--value:'+100*ratio+'%"></i><span>'+display+'</span>';
}
let chosen=0;
const modes=document.querySelectorAll('#mode button');
const total=classes.reduce((sum,r)=>sum+r[1],0);
const mean=classes.reduce((sum,r)=>sum+r[2],0)/total;
const axis=Math.ceil(Math.max(...classes.map(r=>r[1]))/10000)*10000;
function retention(mode){
  select(modes,mode);
  const root=byId('retention');
  root.replaceChildren();
  const focus=i=>{
    chosen=i;
    const [name,all,kept]=classes[i];
    select([...root.children],i);
    byId('selection').innerHTML='<b>'+name+' · '+fmt(kept)+' of '+fmt(all)+' kept ('+percent(kept/all)+')</b><span>'+
      (mode?'Vertical tick · original class count (scale 0–'+fmt(axis)+')':'Vertical tick · '+percent(mean)+' overall retention')+'</span>';
  };
  classes.forEach(([name,all,kept],i)=>{
    const b=document.createElement('button');
    b.className='bar';
    b.style.setProperty('--tone',kept/all>=mean?'var(--blue)':'var(--red)');
    b.style.setProperty('--line',mode?percent(all/axis):percent(mean));
    b.innerHTML=bar(name,mode?kept/axis:kept/all,mode?fmt(kept):percent(kept/all));
    b.onclick=()=>focus(i);
    root.append(b);
  });
  focus(chosen);
}
modes.forEach((b,i)=>b.onclick=()=>retention(i));
retention(0);

const buttons=document.querySelectorAll('.tabs button');
function benchmark(i){
  select(buttons,i);
  const [title,explanation,source,values]=tasks[i];
  byId('metric').textContent=title;
  byId('explain').textContent=explanation;
  byId('source').textContent='Table '+(i+3)+' · Experimental protocol ↗';
  byId('protocol').textContent=source.split(' · ')[1];
  byId('chart').innerHTML=Object.entries(values).sort((a,b)=>b[1]-a[1]).map(([name,n])=>
    '<div class="bar">'+bar(name,i?n/100:n,i?n.toFixed(2)+'%':n.toFixed(4))+'</div>').join('');
}
buttons.forEach((button,i)=>button.onclick=()=>benchmark(i));
benchmark(0);

byId('restore').onclick=()=>{
  zoom(false);
  sample(0);
  chosen=0;
  retention(0);
  benchmark(0);
};
