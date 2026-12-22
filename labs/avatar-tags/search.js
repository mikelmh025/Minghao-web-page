const el = id => document.getElementById(id);
const labels = ['Top length','Direction','Top curl','Side length','Side curl','Braid present','Braid count','Braid position','Braid type'];
const options = [6,8,4,5,4,2,4,3,5], weights = [2.25,2,1,2.25,1,5,2,1,1];
const names = {1:['Down','Downward slant','Horizontal','Upward slant','Center part','Side part','Up','Swept back'],5:['No','Yes']};
const presets = [
  [3,4,1,2,1,0,0,0,0],
  [2,6,3,1,3,0,0,0,0],
  [5,5,0,4,0,1,2,1,2]
];
const defaults = presets[0];
const collections = {
  bitmoji:'Bitmoji', google_cartoon:'Google Cartoon',
  metahuman_female:'MetaHuman · Female', metahuman_male:'MetaHuman · Male',
  novelai_female:'NovelAI · Female', novelai_male:'NovelAI · Male'
};
const controls = labels.map((name,i)=>{
  const label = document.createElement('label'), select = document.createElement('select');
  label.textContent = name;
  for(let v=0;v<options[i];v++) select.add(new Option(names[i]?.[v] ?? v,v));
  select.value = defaults[i];
  label.append(select);
  el('tags').append(label);
  return select;
});
function chart(id, entries, digits) {
  for (const [label,value] of entries) {
    const bar = document.createElement('div');
    bar.className='bar';
    bar.innerHTML='<span></span><span><span><i></i></span></span><b></b>';
    bar.firstChild.textContent=label;
    bar.querySelector('i').style.width=value+'%';
    bar.lastChild.textContent=value.toFixed(digits)+'%';
    el(id).append(bar);
  }
}
chart('chart', [['Direct',31],['Tags · top 1',52],['Tags · top 2',67.2],['Tags · top 3',73.5],['Tags · top 4',80.3]],1);
chart('validation', [['Constant tags',2.11],['ResNet-50',36.95]],2);
// Python's .3f breaks exact halfway cases toward the even last digit.
// Only odd multiples of 1/16 are exact binary half-thousandths.
function formatCost(value) {
  const scaled = value * 1000;
  if (Number.isInteger(value * 16) && scaled % 2 === 0.5) {
    return (Math.floor(scaled) / 1000).toFixed(3);
  }
  return value.toFixed(3);
}
const tagName = (i,v) => names[i]?.[v] ?? v;
function rank(rows) {
  const query = controls.map(s=>Number(s.value));
  document.querySelectorAll('button[data-preset]').forEach(button=>{
    const values = presets[button.dataset.preset];
    button.setAttribute('aria-pressed', values.every((v,i)=>v===query[i]));
  });
  const active = rows.filter(r=>!el('collection').value || el('collection').value===r.group);
  el('size').textContent = active.length+' profiles';
  const best = active.map(row=>{
    const costs = row.tags.map((v,i)=>weights[i]*([0,2,3,4].includes(i) ? Math.abs(query[i]-v)/(options[i]-1) : Number(query[i]!==v)));
    return {...row, costs, score:costs.reduce((a,b)=>a+b,0)};
  }).sort((a,b)=>a.score-b.score || a.group.localeCompare(b.group) || a.id-b.id);
  el('matches').replaceChildren();
  for(const r of best.slice(0,5)){
    const li = document.createElement('li');
    li.innerHTML='<b></b><output></output><small></small>';
    li.querySelector('b').textContent = collections[r.group] || r.group;
    const item = document.createElement('span');
    item.textContent = '#'+r.id;
    li.querySelector('b').append(item);
    li.title = r.group+'/'+r.id;
    li.querySelector('output').textContent = formatCost(r.score);
    li.querySelector('small').textContent = r.costs.map((c,i)=>c ? labels[i]+' '+tagName(i,query[i])+' → '+tagName(i,r.tags[i])+' (+'+formatCost(c)+')' : '').filter(Boolean).join(' · ') || 'Exact tag match';
    el('matches').append(li);
  }
}
fetch('catalog.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(data=>{
  const rows = data.trim().split(/\r?\n/).slice(1).map(line=>{
    const [group,id,...tags] = line.split(',');
    return {group,id:Number(id),tags:tags.map(Number)};
  });
  for(const g of [...new Set(rows.map(r=>r.group))].sort()) el('collection').add(new Option(collections[g] || g,g));
  for(const select of [...controls,el('collection')]) select.onchange=()=>rank(rows);
  function preset(index) {
    controls.forEach((s,i)=>s.value=presets[index][i]);
    rank(rows);
  }
  for (const selector of document.querySelectorAll('[data-preset]')) {
    selector.onclick=()=>preset(selector.dataset.preset);
  }
  el('reset').onclick=()=>{el('collection').value='';preset(0)};
  rank(rows);
}).catch(()=>el('matches').textContent='Could not load the catalog. Download the tag catalog below.');
