// The same stored P23 observations, forecasts and simulated centers as the lecture.
(() => {
  const el = name => document.getElementById('p23-' + name);
  const view = el('view'), step = el('step'), edit = el('case'), play = el('play');
  if (typeof sceneP23 === 'undefined') return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 522 200');
  svg.setAttribute('role','img');
  function draw() {
    const frame = Number(step.value);
    const seconds = ((frame-15)/30).toFixed(2) + ' s';
    el('time').textContent = seconds;
    step.setAttribute('aria-valuetext', seconds);
    const right = edit.value === 'move' ? 'shifted' : 'removed';
    svg.setAttribute('aria-label', 'P23 at ' + seconds + '. Original barrier at left, ' + right + ' barrier at right. Dashed forecasts and solid simulated paths.');
    svg.innerHTML = ['on',edit.value].map((key,j) => {
      const {rail,ref,pred} = sceneP23[key];
      const line = (pts,color,w,dash='none') => '<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>';
      const ball = ([x,y],r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
      return '<g transform="translate('+j*266+' -25)" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
        '<rect y="25" width="256" height="200" rx="3" fill="#eff4f1"/>'+
        (rail ? line(rail.slice(0,2),'#73807a',2*rail[2]) : '')+
        line(ref.slice(0,16),'#869e95',1.6)+ball(ref[0],2.6,'#869e95')+
        line(ref.slice(15,frame+1),'#075a4a',3.4)+
        line(pred,'#be5926',1.7,'3 4')+ball(ref[frame],5.6,'#075a4a')+
        ball(pred[frame-15],2.5,'#ed995c')+'</g>';
    }).join('');
  }
  let timer;
  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play';
  }
  play.onclick = () => {
    if (timer) return pause();
    step.value = 15;
    draw();
    play.textContent = 'Pause';
    timer = setInterval(() => {
      step.stepUp();
      draw();
      if (step.value === step.max) pause();
    }, 1000/30);
  };
  step.oninput = () => { pause(); draw(); };
  edit.onchange = draw;
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  draw();
  view.replaceChildren(svg);
  el('tools').hidden = false;
})();
