const el = id => document.getElementById(id);
const labels = ['Top length','Direction','Top curl','Side length','Side curl','Braid present','Braid count','Braid position','Braid type'];
const options = [6,8,4,5,4,2,4,3,5], weights = [2.25,2,1,2.25,1,5,2,1,1];
const names = {1:['Down','Downward slant','Horizontal','Upward slant','Center part','Side part','Up','Swept back'],5:['No','Yes']};
const defaults = [3,4,1,2,1,0,0,0,0];
const controls = labels.map((name,i)=>{
  const label = document.createElement('label'), select = document.createElement('select');
  label.textContent = name;
  for(let v=0;v<options[i];v++) select.add(new Option(names[i]?.[v] ?? v,v));
  select.value = defaults[i];
  label.append(select);
  el('tags').append(label);
  return select;
});
for (const [name,r] of [['Direct',31],['Tags · top 1',52],['Tags · top 2',67.2],['Tags · top 3',73.5],['Tags · top 4',80.3]]) {
  el('chart').insertAdjacentHTML('beforeend','<div class="bar"><span>'+name+'</span><i style="width:'+r+'%"></i><span>'+r.toFixed(1)+'%</span></div>');
}
function rank(rows) {
  const query = controls.map(s=>Number(s.value));
  const active = rows.filter(r=>!el('collection').value || el('collection').value===r.group);
  el('size').textContent = active.length+' profiles';
  const best = active.map(row=>{
    const costs = row.tags.map((v,i)=>weights[i]*([0,2,3,4].includes(i) ? Math.abs(query[i]-v)/(options[i]-1) : Number(query[i]!==v)));
    return {...row, costs, score:costs.reduce((a,b)=>a+b,0)};
  }).sort((a,b)=>a.score-b.score || a.group.localeCompare(b.group) || a.id-b.id);
  el('matches').replaceChildren();
  for(const r of best.slice(0,5)){
    const li = document.createElement('li');
    li.innerHTML='<div class="row"><strong></strong><output></output></div><div class="note"></div>';
    li.querySelector('strong').textContent = r.group+'/'+r.id;
    li.querySelector('output').textContent = r.score.toFixed(3);
    li.querySelector('.note').textContent = r.costs.map((c,i)=>c ? labels[i]+' +'+c.toFixed(3) : '').filter(Boolean).join(' · ') || 'Exact tag match';
    el('matches').append(li);
  }
}
fetch('catalog.csv').then(r=>{if(!r.ok)throw Error();return r.text()}).then(data=>{
  const rows = data.trim().split(/\r?\n/).slice(1).map(line=>{
    const [group,id,...tags] = line.split(',');
    return {group,id:Number(id),tags:tags.map(Number)};
  });
  for(const g of [...new Set(rows.map(r=>r.group))].sort()) el('collection').add(new Option(g,g));
  for(const select of [...controls,el('collection')]) select.onchange=()=>rank(rows);
  el('reset').onclick=()=>{controls.forEach((s,i)=>s.value=defaults[i]); el('collection').value='';rank(rows)};
  rank(rows);
}).catch(()=>el('matches').textContent='Could not load the catalog. Use the CSV link below to download it.');
