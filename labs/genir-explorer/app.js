'use strict';
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
function link(url, text) {
  const a = el('a',text);
  a.href = url;
  return a;
}
const {gallery, cases, revision} = GenIRData;
let current, index = 0, timer, textMode = 'query', showAll = false;
let imports = [];
const pad = n => String(n).padStart(2,'0');
function preview(src, title, photo) {
  pause();
  $('readerTitle').textContent = title;
  const image = new Image();
  image.alt = title;
  image.src = src;
  const body = $('readerBody');
  body.replaceChildren(image);
  if (photo) {
    const p=el('p');
    p.append(link(photo.url,photo.title),' · '+photo.author+' · CC BY 2.0');
    body.append(p);
  }
  $('reader').showModal();
}
function loadPhoto(node,src,title,photo) {
  node.textContent = 'Loading…';
  node.setAttribute('aria-busy', Boolean(src));
  node.disabled = true;
  if(!src) {
    node.textContent='Image missing';
    return;
  }
  const image = new Image();
  image.alt = title;
  image.onerror = () => {
    if (node.contains(image)) {
      node.textContent = 'Image unavailable';
      node.setAttribute('aria-busy', 'false');
      node.disabled = true;
    }
  };
  image.hidden = true;
  image.onload = () => {
    if (!node.contains(image)) return;
    image.hidden = false;
    node.replaceChildren(image);
    node.setAttribute('aria-busy', 'false');
    node.disabled = false;
  };
  node.append(image);
  image.src = src;
  node.onclick = () => preview(src,title,photo);
}
function pause(){
  clearInterval(timer);
  timer = null;
  $('play').textContent='▶ Play';
}
function updateText(expanded=false){
  const r=current.rounds[index];
  const feedback=textMode==='feedback';
  $('feedback').setAttribute('aria-pressed',feedback);
  $('query').setAttribute('aria-pressed',!feedback);
  let content;
  if(feedback) content=index===0 ? 'The first image comes from the initial query. Step forward to see how feedback from this image guided the next round.' :
      r.comparison ? 'On round '+(index-1)+' → '+index+'\n\n'+r.comparison.replaceAll('**','').replace(/^\* +/gm,'• ') : 'No feedback was supplied for this round.';
  else content=r.caption || 'No caption was supplied for this round.';
  const expandable=feedback && content.length>300;
  $('expand').hidden=!expandable;
  $('expand').setAttribute('aria-expanded',expanded);
  $('expand').textContent=expanded?'Collapse feedback':'Show full feedback';
  $('copy').textContent=expandable && !expanded ? content.slice(0,300).replace(/\s+\S*$/,'')+'…' : content;
  $('copy').scrollTop=0;
}
function updateMatches(){
  const row=current.rounds[index];
  const ranking=Explorer.ranking(row.scores,current.id);
  const cards=$('matches');
  cards.replaceChildren();
  const ranks=$('rankline');
  ranks.hidden=!ranking;
  for (const [i,b] of Array.from(ranks.children).entries())b.setAttribute('aria-pressed',i===index);
  cards.hidden=!ranking;
  $('all').hidden=!ranking;
  if (!ranking) {
    $('rank').textContent=row.rank?'Rank '+row.rank:'';
    $('explain').textContent=row.rank?'Target rank supplied in the imported file.':'No target rank or retrieval results supplied for this round.';
    return;
  }
  $('rank').textContent='Target '+ranking.rank+' / '+ranking.rows.length;
  $('explain').textContent='Local search · ResNet-18 cosine similarity on '+ranking.rows.length+' photos. Separate from the paper’s benchmark.';
  $('all').textContent=showAll?'Show top five ↑':'Show all '+ranking.rows.length+' matches ↓';
  for(const [i,[id,score]] of ranking.rows.entries()) {
    if(i>=5 && !showAll)break;
    const isTarget=id===current.id;
    const m=gallery[id];
    const tile=el('button',null,'tile'+(isTarget?' target':''));
    const thumb=el('span',null,'image');
    const label=el('span',null,'caption');
    const img=new Image();
    img.src=m.file;img.alt=m.title;
    thumb.append(img);
    label.append(el('span','#'+(i+1)+(isTarget?' Target':'')),el('span',score.toFixed(3)));
    tile.append(thumb,label);
    tile.onclick=()=>preview(m.file,'Match '+(i+1)+' · '+score.toFixed(3),m);
    cards.append(tile);
  }
}
function seek(n,playing=false){
  if(!playing)pause();
  index=Math.min(current.rounds.length-1,Math.max(0,n));
  const r=current.rounds[index];
  $('prev').disabled=index===0;
  $('next').disabled=index===current.rounds.length-1;
  $('scrub').value=index;
  $('scrub').setAttribute('aria-valuetext','Round '+index+' of '+(current.rounds.length-1));
  $('position').textContent=pad(index)+' / '+pad(current.rounds.length-1);
  $('number').textContent='R'+pad(index);
  $('roundTitle').textContent=r.missing?'Round '+index+' missing':index ? 'Refinement '+pad(index) : 'Initial query';
  loadPhoto($('generated'),r.file,'Generated image · Round '+index);
  const strip=$('strip');
  for (const [i,btn] of Array.from(strip.children).entries())btn.setAttribute('aria-pressed',i===index);
  const active=strip.children[index];
  if(active.offsetLeft+active.offsetWidth>strip.scrollLeft+strip.clientWidth || active.offsetLeft<strip.scrollLeft)
    strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2;
  updateText();
  updateMatches();
  if($('next').disabled)pause();
}
function choose(sample){
  pause();
  current=sample;
  showAll=false;
  textMode='query';
  $('cases').replaceChildren();
  for(const s of cases){
    const button=el('button',s.local?'Imported':s.name);
    button.setAttribute('aria-pressed',s===sample);
    button.onclick=()=>{choose(s);$('cases').children[cases.indexOf(s)].focus({preventScroll:true})};
    $('cases').append(button);
  }
  const meta=$('meta');
  if(sample.local) {
    meta.textContent='Imported · '+sample.id;
    const missing=sample.rounds.filter(r=>!r.file).length;
    $('hint').textContent=(sample.target?'':'Target image missing. ')+(missing?missing+' generated image(s) missing. ':'')+'Replay from your local files.';
  } else {
    const label=sample.id.padStart(12,'0');
    meta.replaceChildren(link('https://huggingface.co/datasets/dyang39/GenIR/tree/'+revision+'/image_'+label,'COCO · '+label+' ↗'));
    $('hint').textContent=sample.hint;
  }
  loadPhoto($('target'),sample.target,'Target photo',sample.local?null:gallery[sample.id]);
  $('scrub').max=sample.rounds.length-1;
  $('scrub').disabled=$('play').disabled=sample.rounds.length===1;
  $('strip').replaceChildren();
  $('rankline').replaceChildren();
  for (const r of sample.rounds) {
    const button=el('button',null,'thumb');
    button.setAttribute('aria-label','Round '+r.round+(r.file?'':' · image missing'));
    button.title='Round '+r.round;
    if(r.file) {
      const img=new Image();
      img.alt='';
      img.onerror=()=>button.textContent=pad(r.round);
      img.src=r.file;
      button.append(img);
    } else button.textContent=pad(r.round);
    button.onclick=()=>seek(r.round);
    $('strip').append(button);
    if(r.scores){
      const rank = Explorer.ranking(r.scores,sample.id).rank;
      const step=el('button');
      step.append(el('span','R'+pad(r.round)),el('strong','#'+rank));
      step.setAttribute('aria-label','Round '+r.round+', target rank '+rank);
      step.onclick=()=>seek(r.round);
      $('rankline').append(step);
    }
  }
  seek(0);
}
$('query').onclick=()=>{textMode='query';updateText()};
$('feedback').onclick=()=>{textMode='feedback';updateText()};
$('next').onclick=()=>seek(index+1);
$('prev').onclick=()=>seek(index-1);
$('scrub').oninput=e=>seek(Number(e.target.value));
$('all').onclick=()=>{showAll=!showAll;updateMatches()};
$('expand').onclick=()=>{
  pause();
  updateText($('expand').getAttribute('aria-expanded')!=='true');
};
function startTimer(){
  clearInterval(timer);
  timer=setInterval(()=>seek(index+1,true),2200/Number($('speed').value));
}
$('speed').onchange=()=>{if(timer)startTimer()};
$('play').onclick=()=>{
  if(timer)return pause();
  if($('next').disabled)seek(0);
  $('play').textContent='Ⅱ Pause';
  startTimer();
};
$('full').onclick=()=>{
  pause();
  $('readerTitle').textContent='Recorded dialogue';
  const body=$('readerBody');
  body.replaceChildren();
  for(const r of current.rounds) {
    const h=el('h3','Round '+r.round);
    body.append(h);
    if(r.comparison)body.append(el('p',r.comparison.replaceAll('**','')));
    body.append(el('p',r.caption||'No caption supplied.'));
  }
  $('reader').showModal();
  $('reader').scrollTop=0;
};
for(const m of Object.values(gallery)) {
  const li=el('li');
  li.append(link(m.url,m.title),' · '+m.author);
  $('credits').append(li);
}
function beginImport(){
  pause();
  $('error').textContent='';
  if(!$('importer').open)$('importer').showModal();
}
async function openFiles(files) {
  beginImport();
  const urls=[];
  try {
    const list=Array.from(files);
    const docs=list.filter(f=>/\.json$/i.test(f.name));
    if(docs.length!==1)throw new Error('Choose exactly one JSON file together with its images.');
    if(docs[0].size>2*1024*1024)throw new Error('JSON must be smaller than 2 MB.');
    const sample=Explorer.parse(JSON.parse(await docs[0].text()));
    Explorer.bind(sample,list,file=>{
      const url=URL.createObjectURL(file);
      urls.push(url);
      return url;
    });
    imports.forEach(url=>URL.revokeObjectURL(url));
    imports=urls;
    if(cases.at(-1).local)cases.pop();
    cases.push(sample);
    $('importer').close();
    choose(sample);
  } catch(error){
    urls.forEach(url=>URL.revokeObjectURL(url));
    $('error').textContent=error instanceof SyntaxError?'Invalid JSON. Try the example file.':error.message;
  }
}
$('openImport').onclick=beginImport;
for(const [btn,input] of [['choose','files'],['chooseFolder','folder']]) {
  $(btn).onclick=()=>$(input).click();
  $(input).onchange=e=>{if(e.target.files.length)openFiles(e.target.files);e.target.value=''};
}
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{
  e.preventDefault();
  if(!$('reader').open && e.dataTransfer.files.length)openFiles(e.dataTransfer.files);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
const initial=(location.hash === '#suitcase' && cases.find(c => c.id === '560752')) || cases[0];
$('restore').onclick=()=>{ $('speed').value='1'; choose(initial); };
choose(initial);
