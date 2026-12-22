// Original miniature landscapes printed on the film sample.
function still(r){
 let seed=Number(r.id.slice(2));const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const c=document.createElement('canvas');c.width=720;c.height=310;
 const g=c.getContext('2d');
 const ink='#141e22',color=r.tint,sky=g.createLinearGradient(0,0,0,250);
 sky.addColorStop(0,color);sky.addColorStop(1,'#ffd695');g.fillStyle=sky;g.fillRect(0,0,720,310);
 const rect=(x,y,w,h,v)=>{g.fillStyle=v;g.fillRect(x,y,w,h)};
 function path(pts,v,stroke=0){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(stroke){g.strokeStyle=v;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=v;g.fill()}}
 const x=275+rnd()*290;
 g.beginPath();g.arc(x,122,45,0,7);g.fillStyle='#ffe2a3';g.fill();
 for(let i=0;i<34;i++)rect(rnd()*730-35,rnd()*130,rnd()*160,1+rnd()*7,'#ffdfaa21');
 for(let i=0;i<3;i++){
  let p=[[0,310]],m=rnd()*4;
  for(let j=0;j<740;j+=12)p.push([j,117+31*i+38*Math.sin(j*.008+m)+19*Math.cos(j*.025)+rnd()*11]);
  path([...p,[740,310]],['#25293249','#222a2d80','#192b2cbe'][i]);
 }
 if([0,3].includes(r.art)){
  rect(0,202,720,116,'#495958');for(let i=0;i<1200;i++){
   const u=rnd()*720;rect(u,202+rnd()*107,1+rnd()*45,1+rnd()*2,Math.abs(u-x)<35+rnd()*52?'#ffc985a5':'#192b2f55')
  }
  if(r.art===0){
   for(let j=0;j<5;j++){const u=320+48*j,v=138-rnd()*44;rect(u,v,6,64+180-v,ink);path([[u-32,v+13],[u+85,v-44],[u+85,v-36],[u-32,v+23]],ink);path([[u,v],[u+7,v-32],[u+84,v-40]],ink,2)}
   path([[305,203],[622,203],[586,236],[329,236]],ink);
   rect(337,172,74,35,ink);rect(348,157,51,18,ink);
   for(let j=0;j<5;j++)rect(344+j*13,180,6,4,'#ffb85c')
  }else{
   path([[282,302],[409,218],[548,195],[617,234],[720,243],[720,310]],ink);
   path([[470,212],[482,87],[514,87],[527,210]],'#eec796');
   rect(476,129,45,23,color);rect(473,81,52,9,ink);rect(483,61,32,20,'#ffd968');
   path([[472,60],[498,40],[524,60]],ink);path([[490,65],[184,90],[231,119],[490,78]],'#ffefb554');
  }
 }else if(r.art===1){
  rect(0,235,720,75,ink);
  for(let i=0;i<3;i++){let u=200+i*164;rect(u,151,158,79,ink);rect(u+7,206,143,7,'#ae4e27');for(let j=0;j<6;j++)rect(u+10+j*24,165,17,28,'#f7c376');for(let j=0;j<2;j++)rect(u+20+j*93,225,25,18,ink)}
  for(let i=0;i<3;i++){rect(267+i*190,57,7,181,ink);rect(243+i*190,70,64,5,ink)}
  for(let i=0;i<2;i++)path([[0,3+26*i],[300,72+26*i],[500,100+26*i],[720,110+26*i]],ink,2);
 }else{
  for(let i=0;i<100;i++){
   let u=rnd()*730,v=244+rnd()*78,h=rnd()*189+28;
   for(let j=0;j<4;j++)path([[u,v-h+j*h*.17],[u-h*.16,v-h*.47+j*h*.17],[u+h*.16,v-h*.47+j*h*.17]],ink);
   rect(u-2,v-26,5,33,ink)
  }
  path([[378,226],[448,284],[512,310],[359,310],[403,283]],'#d3ba8d')
 }
 const pix=g.getImageData(0,0,720,310);
 for(let i=0;i<pix.data.length;i+=4){const v=(rnd()-.5)*35;for(let j=0;j<3;j++)pix.data[i+j]+=v}
 g.putImageData(pix,0,0);for(let i=0;i<5;i++)rect(rnd()*720,0,1,310,'#ffe9c936');
 return c.toDataURL('image/jpeg',.85);
}
const stills=new Map();
function table(r,highlight){
 if(!stills.has(r.id))stills.set(r.id,still(r));
 return '<div class="film"><div style="background-image:url('+stills.get(r.id)+')"></div></div>'+
 '<div class="can"><div class="label"><small>35 mm　/　拷贝盒</small><b>'+r.name+'</b><span>'+r.id+'</span><strong>'+r.year+'</strong></div></div>'+
 '<div class="slips">'+r.docs.map((d,k)=>'<article style="--accent:'+['#883e2a','#365653'][k]+'"><div class="stub"><span>存根 '+(k+1)+'</span><em>'+d.kind+'</em></div><div class="code '+(highlight&&d.ref!==r.id?'mismatch':'')+'">片号　'+d.ref+'</div><strong>'+d.date+' <small>年</small></strong><div class="desc">'+d.desc+'</div></article>').join('')+'</div>';
}
