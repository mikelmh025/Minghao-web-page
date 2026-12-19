// Preview art from the corresponding three entries in arcade/arcade.html.
(() => {
const S = 144;
function ring(c, x, y, r, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
const covers = {
  'echo-hunter'(c, t) {
    c.fillStyle = '#050508'; c.fillRect(0, 0, S, S);
    const p = (t % 2) / 2, r = p * 80;
    ring(c, S / 2, S / 2, r, 3, `rgba(125,211,252,${1 - p})`);
    ring(c, S / 2, S / 2, r * 0.72, 2, `rgba(125,211,252,${(1 - p) * 0.5})`);
    // geometry appears only near the wavefront
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05, d = 30 + i * 8;
      const vis = Math.max(0, 1 - Math.abs(d - r) / 14);
      c.fillStyle = `rgba(148,163,184,${vis})`;
      c.fillRect(S / 2 + Math.cos(a) * d - 4, S / 2 + Math.sin(a) * d - 4, 8, 8);
    }
    dot(c, S / 2, S / 2, 4, '#7dd3fc');
  },
  'ant-empire'(c, t) {
    c.fillStyle = '#0d0d12'; c.fillRect(0, 0, S, S);
    // glowing pheromone river
    c.strokeStyle = 'rgba(80,140,255,0.35)'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(20, 20);
    c.quadraticCurveTo(60, 60 + Math.sin(t) * 8, 118, 118); c.stroke();
    c.strokeStyle = 'rgba(255,120,60,0.3)';
    c.beginPath(); c.moveTo(124, 24); c.quadraticCurveTo(80, 70, 30, 120); c.stroke();
    dot(c, 20, 20, 9, '#1e3a5f'); dot(c, 118, 118, 7, '#4ade80');
    // ants marching the trail
    for (let i = 0; i < 6; i++) {
      const p = ((t * 0.25 + i / 6) % 1);
      const x = 20 + p * 98, y = 20 + p * 98 + Math.sin(t + i) * 3;
      dot(c, x, y, 2, '#dbeafe');
    }
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.2 + i / 4) % 1);
      dot(c, 124 - p * 94, 24 + p * 96, 2, '#fca5a5');
    }
  },
  'star-forge'(c, t) {
    c.fillStyle = '#04040a'; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 20; i++) dot(c, (i * 41 + 9) % S, (i * 29 + 15) % S, 1, '#94a3b8');
    const g = c.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, 26);
    g.addColorStop(0, '#fff7d6'); g.addColorStop(0.4, 'rgba(253,224,71,0.7)'); g.addColorStop(1, 'transparent');
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    dot(c, S / 2, S / 2, 9, '#fde68a');
    // two orbiting planets with elliptical (tilted) trails
    for (const [rx, ry, sp, col, pr] of [[46, 16, 1.1, '#60a5fa', 4], [62, 22, 0.6, '#e0855a', 5.5]]) {
      c.strokeStyle = 'rgba(148,163,184,0.25)'; c.lineWidth = 1;
      c.beginPath(); c.ellipse(S / 2, S / 2, rx, ry, -0.4, 0, 7); c.stroke();
      const a = t * sp;
      const px = S / 2 + Math.cos(a) * rx * Math.cos(-0.4) - Math.sin(a) * ry * Math.sin(-0.4);
      const py = S / 2 + Math.cos(a) * rx * Math.sin(-0.4) + Math.sin(a) * ry * Math.cos(-0.4);
      dot(c, px, py, pr, col);
    }
  },
};
for(const el of document.querySelectorAll('[data-game]')){
  const c=el.getContext('2d');
  c.scale(2,2);
  let frame;
  function paint(t){ c.save(); covers[el.dataset.game](c,t); c.restore(); }
  paint(1);
  const start=()=>{
    if(frame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0=performance.now();
    function animate(t){
      if (!el.getClientRects().length || t-t0>4000) {frame=null;return;}
      paint(1+(t-t0)/1000);
      frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
  };
  const stop=()=>{cancelAnimationFrame(frame);frame=null;paint(1)};
  const link=el.parentElement;
  link.onpointerenter=link.onfocus=start;
  link.onpointerleave=link.onblur=stop;
}
})();
