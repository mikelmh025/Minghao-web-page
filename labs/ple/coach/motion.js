const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
const gold='#ff913c',blue='#55cfff',white='#f1f5ec';
function line(a,b,c,w){
 g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()
}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
function label(txt,x,y,c,size=20){g.fillStyle=c;g.font='600 '+size+'px Menlo,monospace';g.fillText(txt,x,y)}
function grad(x,y,r,c,d){let q=g.createRadialGradient(x-r*.26,y-r*.4,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,d);return q}
function drawMotion(f,cam,peaks,show=false){
 const side=cam===0||cam===1,back=cam===3;
 g.fillStyle=grad(540,320,700,'#33434c','#0a0d13');g.fillRect(0,0,1080,660)
 for(let x=20;x<1080;x+=52)line([x,0],[x,660],'#d0e8ff0d',1)
 for(let y=42;y<660;y+=52)line([0,y],[1080,y],'#d0e8ff10',1)
 for(const s of [-1,1]){
 const x=540+438*s;line([x,58],[x,626],'#101a21',26);line([x+10,58],[x+10,624],'#55636b',2)
 for(let i=0;i<22;i++)oval(x,64+26*i,4,4,'#38424e')
 }
 const marks=peaks.map(t=>Math.max(0,Math.cos(Math.min(Math.abs(f-t)/32,1)*Math.PI/2))**2)
 const xx=[-1,1].map((s,i)=>side?578:540+s*(back?-1:1)*(226-97*marks[i]))
 const yy=marks.map(v=>335-224*v)
 const x=side?517:540;
 // A rigid upper arm and forearm meet at the outer intersection of two circles.
 function arm(i){
 const s=(i?1:-1)*(back?-1:1),mx=xx[i],my=yy[i],c=i?blue:gold,ax=540+s*89,ay=406
 const dx=s*(137-97*marks[i]),dy=my-ay,d=Math.hypot(dx,dy)
 const k=(150**2-157**2+d*d)/(2*d*d),b=Math.sqrt(Math.max(0,150**2/d**2-k*k))
 const a=[side?525:ax,ay],e=[side?537+25*(1-marks[i]):ax+dx*k-s*dy*b,ay+dy*k+s*dx*b],w=[mx,my]
 for(const [p,q,r] of [[a,e,60],[e,w,47]]){
 line(p,q,'#111a21',r+8);line(p,q,'#637888',r);line([p[0]-6,p[1]-6],[q[0]-6,q[1]-6],'#a7b8c1',r*.65)
 }
 oval(...e,21,21,grad(...e,21,'#cbd8df','#53687a'));oval(...e,5,5,'#172632')
 const band=[mx*.78+e[0]*.22,my*.78+e[1]*.22];line(band,[band[0],band[1]+5],c,47)
 if(side){oval(mx,my,59,59,'#0b1014');oval(mx,my,51,51,grad(mx,my,60,'#465560','#1a252e'));oval(mx,my,34,34,c);oval(mx,my,17,17,'#203042');oval(mx,my,9,9,'#bed0dd')}
 else{
 line([mx-71,my],[mx+71,my],'#9aafbd',17);oval(mx,my,26,23,'#bbcad0')
 for(const sign of [-1,1]){
 const q=mx+sign*54;line([q,my-35],[q,my+35],'#0c1119',40);line([q,my-34],[q,my+34],c,29);line([q-6,my-28],[q-6,my+23],'#ffffff60',6)
 }}
 if(show&&f>=peaks[i]){label('F'+peaks[i],mx-28,49,c,24);line([mx-60,58],[mx+60,58],c,3)}
 }
 line([x,334],[x,409],'#748b98',61)
 const body=g.createLinearGradient(x-108,0,x+108,0);body.addColorStop(0,'#3c525f');body.addColorStop(.35,'#9fb4bd');body.addColorStop(.7,'#607785');body.addColorStop(1,'#21343e')
 g.fillStyle=body;g.beginPath();g.moveTo(x-68,680);g.lineTo(x-104,429);g.quadraticCurveTo(x-108,378,x-40,378);g.quadraticCurveTo(x,410,x+40,378);g.quadraticCurveTo(x+115,380,x+98,438);g.lineTo(x+70,680);g.fill()
 line([x-34,408],[x+34,408],'#222e37',6);label('M / 24',x-32,467,'#182832',17)
 oval(x,296,58,74,grad(x,296,81,'#f4f7f2','#6a8395'))
 if(!back){line([x+(side?24:-37),296],[x+(side?50:37),296],'#132534',27);line([x+(side?31:-24),296],[x+(side?49:24),296],'#ccff95',4)}
 if(!side)arm(1);arm(0)
 if(show&&peaks[0]!==peaks[1]&&f===Math.min(...peaks)){
 const i=peaks.indexOf(Math.max(...peaks));g.strokeStyle='#ff5151';g.lineWidth=6;g.strokeRect(xx[i]-90,yy[i]-68,180,136)
 }
 label(['SIDE','SIDE   0.5x','FRONT','REAR'][cam],32,38,white,19);label('F'+String(f).padStart(2,'0'),987,38,white,21)
 if(!side){for(let i=0;i<2;i++){
 const a=xx[i]<540?156:862;label(i?'BLUE':'ORANGE',a,520,i?blue:gold,19)
 for(let j=0;j<=f;j++){const v=Math.cos(Math.min(Math.abs(j-peaks[i])/32,1)*Math.PI/2)**2;oval(a+j*1.19,614-v*70,2,2,i?blue:gold)}
 }}
}
