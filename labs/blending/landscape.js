// Two registered, deterministic illustrations of the same mountain lake.
function landscape(night) {
  const c=document.createElement('canvas');
  c.width=960;c.height=576;
  const g=c.getContext('2d');
  let seed=419;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function gradient(top,bottom,colors){
    const fill=g.createLinearGradient(0,top,0,bottom);
    colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col));
    return fill;
  }
  function disc(x,y,r,color) {
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function poly(color,...v) {
    g.fillStyle=color;g.beginPath();g.moveTo(...v[0]);
    v.slice(1).forEach(point=>g.lineTo(...point));g.closePath();g.fill();
  }
  function line(color,x,y,w,t) {
    g.fillStyle=color;g.fillRect(x,y,w,t);
  }
  g.fillStyle=gradient(0,355,night?['#10253e','#295986','#6b9cbd','#ffb68e']:['#dd7560','#ffb267','#ffdcb4','#fff9de']);
  g.fillRect(0,0,960,355);
  if(night){
    for(let j=0;j<230;j++) disc(rand()*960,rand()*218,rand()**3*1.35+.3,'#fefbe2aa');
    disc(741,98,37,'#fefff0');
    disc(741,98,55,'#edfffd11');disc(741,98,79,'#edfffd09');
  } else {
    disc(220,118,100,'#fff9c300');disc(220,118,76,'#fffbd620');
    disc(220,118,54,'#fff4bf');
    for(let i=0;i<44;i++) {
      const x=rand()*960, y=30+rand()*110;
      poly('#ffe6ac30',[x-80,y+1],[x+65,y-1],[x+rand()*140,y+rand()*4]);
    }
    for(const [x,y,s] of [[343,77,9],[367,67,6],[376,89,5],[353,99,4],[323,87,4]]) {
      poly('#65363c',[x-s,y-3],[x,y],[x+s,y-4],[x+2,y],[x,y+3],[x-3,y-1]);
    }
  }
  seed=942;
  function ridge(points,color,teeth) {
    const path=[];
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      for(let x=x0;x<x1;x+=2){
        const y=y0+(y1-y0)*(x-x0)/(x1-x0);
        path.push([x,y+teeth*(.3*Math.sin(x*.27)+.55*rand())]);
      }
    }
    poly(color,...path,[960,360],[0,360]);
  }
  ridge([[0,117],[89,155],[155,131],[281,222],[366,147],[456,206],[586,138],[747,251],[920,152],[962,202]],night?'#51779c':'#f5ac72',11);
  ridge([[0,139],[135,196],[198,174],[323,254],[482,96],[535,163],[571,136],[610,200],[642,185],[717,250],[901,138],[962,170]],night?'#2d5373':'#cb7253',13);
  const light=night?'#577f9e':'#fbad73',snow=night?'#a1c9d7':'#fff1ce';
  poly(light,[329,254],[482,96],[421,198],[431,194],[403,233],[386,220]);
  poly(snow,[412,167],[482,96],[523,150],[486,129],[468,155],[471,129],[451,149],[439,143]);
  poly(light,[490,215],[571,136],[567,171],[523,212],[533,184]);
  poly(snow,[542,165],[571,136],[602,187],[572,156],[568,170],[563,157]);
  ridge([[0,190],[127,229],[265,215],[369,279],[486,255],[628,278],[765,222],[901,216],[962,158]],night?'#224665':'#a55243',10);
  ridge([[0,230],[210,252],[380,311],[468,289],[576,306],[729,258],[906,246],[962,208]],night?'#15334f':'#743f3f',17);
  line(gradient(345,576,night?['#9dbbc3','#355e77','#12334e']:['#ffd392','#e8905b','#a25142']),0,345,960,232);
  for(let i=0;i<1200;i++){
    const x=rand()*960,y=347+rand()*227;
    line(night?'#cfefff34':'#fff7d846',x,y,rand()*40,.5+rand());
  }
  for(let i=0;i<156;i++){
    const y=346+rand()*220, width=rand()*60;
    line(night?'#d5f7ff85':'#fff6bf90',(night?741:220)+(rand()-.5)*(y-250)*.54-width/2,y,width,rand()*2+.3);
  }
  seed=350;
  function pine(x,y,h,col){
    line(col,x-h*.015,y-h,h*.03,h);
    for(let i=0;i<12;i++){
      const t=i/12,s=(t+.2)*h*(.13+rand()*.065),p=y-h*(1-t*.8);
      poly(col,[x,p-h*.12],[x-s,p+h*.13],[x-s*.5,p+h*.1],[x,p+h*.14],[x+s,p+h*.13]);
    }
  }
  const shore=night?'#102e42':'#49343a', near=night?'#081d2c':'#2b2832';
  poly(shore,[0,290],[140,306],[315,357],[409,368],[0,380]);
  poly(shore,[960,276],[756,316],[608,355],[960,361]);
  for(let i=0;i<360;i++){
    const x=rand()*355, h=rand()**2*(355-x)*.28+5;
    const right=i%2;
    pine(right?960-x:x,(right?299:306)+x*.167,h,shore);
  }
  poly(near,[0,446],[91,483],[204,511],[331,576],[0,576]);
  poly(near,[960,420],[904,465],[799,511],[673,576],[960,576]);
  for(let i=0;i<55;i++){
    const x=rand()*260;
    pine(i%2?x:960-x,474+x*.41,(275-x)*(.06+rand()*.65),near);
  }
  pine(71,498,236,near);pine(844,500,183,near);
  // A small sailboat makes alignment at the seam easy to inspect.
  line(near,474,378,2,65);
  poly('#fff1ce',[471,386],[471,435],[443,435]);
  poly(night?'#d58c61':'#b73c2e',[479,396],[479,435],[499,435]);
  poly(near,[438,439],[508,439],[497,448],[451,448]);
  for(let i=0;i<65;i++) line('#ffe5c055',447+rand()*48,450+rand()*55,rand()*15,1);
  const pixels=g.getImageData(0,0,c.width,c.height);
  for(let i=0;i<pixels.data.length;i+=4) {
    const d=(rand()+rand()-1)*13;
    for(let j=0;j<3;j++) pixels.data[i+j]+=d;
  }
  g.putImageData(pixels,0,0);
  return c;
}
