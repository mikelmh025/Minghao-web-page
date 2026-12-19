// Separable binomial reduction and bilinear expansion on an even sample grid.
const Pyramid = (() => {
  const half = n => Math.ceil(n / 2);
  const filter = [1, 4, 6, 4, 1];
  function down({w,h,c,data}) {
    const cols = half(w), rows = half(h);
    const tmp = new Float32Array(cols * h * c);
    const result = new Float32Array(cols * rows * c);
    for (let x = 0; x < cols; ++x) {
      for (let j = 0; j < 5; ++j) {
        const sx = Math.min(w - 1, Math.max(0, 2*x+j-2));
        for (let y = 0; y < h; ++y) {
          const dest = (y*cols+x)*c, src = (y*w+sx)*c;
          for (let i = 0; i < c; ++i) tmp[dest+i] += data[src+i] * (filter[j]/16);
        }
      }
    }
    for (let y = 0; y < rows; ++y) {
      for (let j = 0; j < 5; ++j) {
        const sy = Math.min(h - 1, Math.max(0, 2*y+j-2));
        const dest = y*cols*c, src = sy*cols*c;
        for (let i = 0; i < cols*c; ++i) result[dest+i] += tmp[src+i] * (filter[j]/16);
      }
    }
    return {w:cols, h:rows, c, data:result};
  }
  function up({w,h,c,data}, W,H) {
    const result = new Float32Array(W*H*c);
    for (let y=0;y<H;y++) {
      const top = (y>>1)*w*c, bottom = Math.min(h-1,(y+1)>>1)*w*c;
      for (let x=0;x<W;x++) {
        const left=(x>>1)*c, right=Math.min(w-1,(x+1)>>1)*c, dest=(y*W+x)*c;
        for (let i=0;i<c;i++) {
          result[dest+i] = (data[top+left+i]+data[top+right+i]+
                            data[bottom+left+i]+data[bottom+right+i])/4;
        }
      }
    }
    return result;
  }
  function prepare(rgb, w, h, depth) {
    if (!Number.isInteger(depth) || depth<0 || 2**depth>Math.min(w,h) ||
        !Number.isInteger(w) || !Number.isInteger(h) || rgb.length!==w*h*3) {
      throw new Error('Invalid dimensions or pyramid depth');
    }
    const gaussian=[{data:rgb,w,h,c:3}], bands=[];
    for (let n=0;n<depth;n++) {
      const prev=gaussian[n], next=down(prev), residual=up(next,prev.w,prev.h);
      for (let i=0;i<residual.length;i++) residual[i]=prev.data[i]-residual[i];
      bands.push(residual);
      gaussian.push(next);
    }
    return {gaussian,bands};
  }
  function blend(a,b,mask,depth) {
    const {w,h}=a.gaussian[0];
    if (!Number.isInteger(depth) || depth<0 || !a.gaussian[depth] || !b.gaussian[depth] ||
        b.gaussian[0].w!==w || b.gaussian[0].h!==h || mask.length!==w*h) {
      throw new Error('Mismatched inputs or depth');
    }
    const masks=[{w,h,c:1,data:mask}];
    for (let n=0;n<depth;n++) masks.push(down(masks[n]));
    let result;
    for (let n=depth;n>=0;--n) {
      const {w:W,h:H,data:m}=masks[n], base=n===depth;
      const data=base ? new Float32Array(W*H*3) : up(result,W,H);
      const A=base?a.gaussian[n].data:a.bands[n], B=base?b.gaussian[n].data:b.bands[n];
      for(let p=0,i=0;p<m.length;p++) {
        const t=m[p];
        for (let j=0;j<3;j++,i++) data[i]+=A[i]+(B[i]-A[i])*t;
      }
      result={w:W,h:H,c:3,data};
    }
    return result.data;
  }
  return {prepare,blend};
})();
if(typeof module!=='undefined') module.exports=Pyramid;
