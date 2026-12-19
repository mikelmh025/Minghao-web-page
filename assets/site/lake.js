(() => {
  const canvas = document.getElementById('lake');
  const ctx = canvas.getContext('2d');
  // Render the same illustration as the standalone tool at half resolution.
  const w=480, h=288;
  canvas.width=w;
  canvas.height=h;
  function paint(){
    const sources=[false,true].map(night=>{
      ctx.drawImage(landscape(night),0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h).data;
      const rgb=new Float32Array(w*h*3);
      for(let i=0,j=0;i<pixels.length;i+=4) {
        rgb[j++]=pixels[i];rgb[j++]=pixels[i+1];rgb[j++]=pixels[i+2];
      }
      return Pyramid.prepare(rgb,w,h,6);
    });
    const mask=new Float32Array(w*h);
    for(let y=0;y<h;y++) mask.fill(1,w*y+w/2,w*(y+1));
    const image=Pyramid.blend(...sources,mask,6);
    const output=ctx.createImageData(w,h);
    for(let i=0,j=0;i<output.data.length;i+=4){
      output.data[i]=image[j++];output.data[i+1]=image[j++];
      output.data[i+2]=image[j++];output.data[i+3]=255;
    }
    ctx.putImageData(output,0,0);
  }
  if (!('IntersectionObserver' in window)) return paint();
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){observer.disconnect();paint()}
  },{rootMargin:'440px'});
  observer.observe(canvas);
})();
