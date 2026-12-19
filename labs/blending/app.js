'use strict';
const el=id=>document.getElementById(id);
const canvas=el('image'), ctx=canvas.getContext('2d'), W=canvas.width, H=canvas.height;
const buf=ctx.createImageData(W,H), mask=new Float32Array(W*H);
let sources=[], mode='blend', pending=[0,0], replaceIndex=0, frame=0;

function input(c) {
  const rgba=c.getContext('2d').getImageData(0,0,W,H).data;
  const rgb=new Float32Array(W*H*3);
  for(let i=0,j=0;i<rgba.length;i+=4){
    rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2];
  }
  return {c,p:Pyramid.prepare(rgb,W,H,8)};
}
function updateInputs() {
  for(let i=0;i<2;i++){
    const thumb=el(i?'openB':'openA').querySelector('canvas');
    thumb.getContext('2d').drawImage(sources[i].c,0,0,thumb.width,thumb.height);
  }
  schedule();
}
function render() {
  frame=0;
  const depth=+el('level').value, x=Math.round(W*(+el('seam').value)/100);
  for(let y=0;y<H;y++){
    mask.fill(0,y*W,y*W+x);
    mask.fill(1,y*W+x,(y+1)*W);
  }
  const pixels=mode==='mask'?null:Pyramid.blend(sources[0].p,sources[1].p,mask,mode==='direct'?0:depth);
  for(let i=0,j=0,k=0;i<buf.data.length;i+=4,k++){
    for(let ch=0;ch<3;ch++) buf.data[i+ch]=pixels?pixels[j++]:255*mask[k];
    buf.data[i+3]=255;
  }
  ctx.putImageData(buf,0,0);
  el('info').textContent=mode==='mask'?'Black selects A · White selects B':
    mode==='direct'||!depth?'Direct cut · No smoothing':depth+' reductions · '+(depth+1)+' scales';
}
function schedule(){
  el('percent').textContent=el('seam').value+'%';
  el('depth').textContent=el('level').value;
  el('guide').style.left=el('seam').value+'%';
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
  if(!frame) frame=requestAnimationFrame(render);
}
function reset() {
  pending[0]++;pending[1]++;
  el('seam').value=50;
  el('level').value=7;
  mode='blend';
  sources=[input(landscape(false)),input(landscape(true))];
  updateInputs();
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{mode=b.dataset.view;schedule()});
el('seam').oninput=schedule;
el('level').oninput=()=>{mode='blend';schedule()};
el('swap').onclick=()=>{pending[0]++;pending[1]++;sources.reverse();updateInputs()};
el('reset').onclick=reset;
el('save').onclick=()=>{
  if(frame){cancelAnimationFrame(frame);render()}
  const a=document.createElement('a');
  a.download='lake-'+mode+'-'+el('seam').value+'pct.png';
  a.href=canvas.toDataURL('image/png');
  a.click();
};
for(const [i,id] of ['openA','openB'].entries()){
  el(id).onclick=()=>{replaceIndex=i;el('pick').click()};
}
el('pick').onchange=async e=>{
  const file=e.target.files[0], index=replaceIndex, token=++pending[index];
  if(!file) return;
  e.target.value='';
  try {
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25000000) throw new Error();
    const img=await createImageBitmap(file);
    if(token!==pending[index]){img.close();return}
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d'), scale=Math.max(W/img.width,H/img.height);
    g.fillStyle='white';g.fillRect(0,0,W,H);
    g.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale);
    img.close();
    sources[index]=input(c);updateInputs();
  } catch {
    if(token===pending[index]) el('info').textContent='Choose a valid JPG, PNG or WebP up to 25 MB.';
  }
};
function drag(e){
  const r=canvas.getBoundingClientRect();
  el('seam').value=Math.round((e.clientX-r.left)/r.width*100);
  schedule();
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);el('guide').hidden=false;drag(e);
};
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))drag(e)};
canvas.onlostpointercapture=()=>{el('guide').hidden=true};
reset();
