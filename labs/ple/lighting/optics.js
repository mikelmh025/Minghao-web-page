// Screen-space sampling is limited to unobstructed paths from the original CUDA set.
const W=1024,H=576,PIX=W*H,COUNT=96,TOP=[0,0,.66,.763,.726,.72];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const unit=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
function camera(i){
 const t=i/95,s=t*t*(3-2*t),ang=(-44+76*(.29*t+.71*s))*Math.PI/180;
 const dist=3.95-1.25*Math.sin(2.46*t+.32);
 const x=dist*Math.sin(ang),y=2.04-.92*s,z=dist*Math.cos(ang);
 const f=unit([.06-.12*s-.115*Math.sin(Math.PI*t)-x,1.205-y,-z]);
 const side=unit(cross(f,[0,1,0])),up=cross(side,f),r=.043*Math.sin(t*6.28);
 const du=side.map((a,k)=>(a*Math.cos(r)+up[k]*Math.sin(r))*1.18/W);
 const dv=up.map((a,k)=>(-a*Math.cos(r)+side[k]*Math.sin(r))*1.18/W);
 const first=f.map((v,k)=>v+(.5-W/2)*du[k]+(.5-H/2)*dv[k]);
 const pull=clamp((t-.435)/.118,0,1)*clamp((.824-t)/.136,0,1);
 return {x,y,z,first,du,dv,pull:pull*pull*(3-2*pull)};
}
const cameras=Array.from({length:COUNT},(_,i)=>camera(i));
const decode=s=>new Uint32Array(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
const runs=frames.map(v=>decode(v[2]));
// For a wall reflection, virtual Z = twice the mirror plane minus the panel Z.
// A second reflection in a horizontal surface also reverses the vertical component.
function rayTable(i){
 const {x,y,z,first:b,du:u,dv:v}=cameras[i],rr=runs[i];
 let n=0;
 for(const a of rr)if(((a>>>22)&3)===2)n+=Math.ceil((((a>>>3)&511)+1)/4);
 const tx=new Float32Array(n),ty=new Float32Array(n),oy=new Float32Array(n);
 const type=new Uint8Array(n);let w=0;
 for(const a of rr){
  const start=a>>>12,row=start>>>10,path=a&7;
  if((row&3)!==2)continue;
  const left=start&1023,end=left+((a>>>3)&511);
  for(let j=left+((2-left)&3);j<=end;j+=4){
   const iz=1/(b[2]+j*u[2]+row*v[2]);
   tx[w]=(b[0]+j*u[0]+row*v[0])*iz;
   ty[w]=(b[1]+j*u[1]+row*v[1])*iz*(path===1?1:-1);
   oy[w]=path===1?y:2*TOP[path]-y;type[w++]=path;
  }
 }
 return {x,z,tx,ty,oy,type,n:w};
}
const samples=cameras.map((_,i)=>rayTable(i));
// Geometric silhouette of the front of the panel, top flag, yoke, pivot and stand.
function part(dx,dy){
 const a=Math.abs(dx);
 if(a<.97&&dy>=-.775&&dy<=.843)return 1;
 if(a<=1.125){
  if((a>=1&&dy>=-.99&&dy<=.05)||Math.abs(dy+.959)<.057)return 2;
  if(a>=.94&&Math.abs(dy)<.095)return 3;
  if(dy<-.94&&(a<.071||(a<.10&&dy>-1.18)||(dx>0&&dx<.26&&Math.abs(dy+1.1)<.027)))return 2;
 }
 return 0;
}
function sweep(pos){
 const {x,z,h}=pos;
 return samples.map(({x:ox,z:oz,tx,ty,oy,type,n})=>{
  const d=-2.84-z+.118-oz,sx=ox-x;
  let m=0,t=0;
  for(let i=0;i<n;i++){
   const dx=sx+d*tx[i];if(Math.abs(dx)>1.126)continue;
   const y=oy[i]+d*ty[i];if(y<0||!part(dx,y-h))continue;
   if(type[i]===1)m++;else t++;
  }
  return {m,t,p:(m+t)*1600/PIX};
 });
}
function project(index,pos,image){
 // Independent bounds prevent one rectangle from covering the gap between reflections.
 const bounds=[{left:W,top:H,right:-1,bottom:-1},{left:W,top:H,right:-1,bottom:-1}];
 const {x,y,z,first:b,du:u,dv:v}=cameras[index],d=-2.84-pos.z+.118-z;
 const pixels=image.data;pixels.fill(0);
 let m=0,t=0;
 for(const r of runs[index]){
  const start=r>>>12,row=start>>>10,path=r&7,table=path!==1;
  const left=start&1023,end=left+((r>>>3)&511);
  const oy=table?2*TOP[path]-y:y;
  let X=b[0]+row*v[0]+left*u[0],Y=b[1]+row*v[1]+left*u[1],Z=b[2]+row*v[2]+left*u[2];
  for(let j=left;j<=end;j++,X+=u[0],Y+=u[1],Z+=u[2]){
   const k=d/Z,dx=x+X*k-pos.x;if(Math.abs(dx)>1.126)continue;
   const py=oy+(table?-Y:Y)*k;
   if(py<0)continue;
   const dy=py-pos.h,kind=part(dx,dy);
   if(!kind)continue;
   if(table)t++;else m++;
   const box=bounds[table?1:0];
   if(j<box.left)box.left=j;
   if(j>box.right)box.right=j;
   if(row<box.top)box.top=row;
   box.bottom=row;
   const a=Math.abs(dx),bb=Math.abs(dy),id=(row*W+j)*4;
   let red=8,green=12,blue=17,opacity=table?178:253;
   if(kind===1&&a<.845&&bb<.66&&a>.016&&Math.abs(a-.418)>.017&&Math.abs(bb-.216)>.016){
    const e=1-.084*(a*a+bb*bb)-.08*Math.max(0,1-25*Math.min(.845-a,.66-bb));
    red=222*e;green=247*e;blue=255*e;opacity=table?213:255;
   }else if(kind===3||(a>1.02&&a<1.11&&Math.abs(dy+.86)<.064)){
    red=184;green=105;blue=40;
   }else if((a>.96&&kind===1)||(kind===2&&a>1.05&&a<1.075&&dy<-.11&&dy>-.84)){
    red=100;green=72;blue=46;
   }
   pixels[id]=red;pixels[id+1]=green;pixels[id+2]=blue;pixels[id+3]=opacity;
  }
 }
 return {m,t,p:(m+t)*100/PIX,boxes:bounds.filter(b=>b.right>=0)};
}
