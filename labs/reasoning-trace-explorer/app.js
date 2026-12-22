(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { readData, compare, DEFAULTS, MAX_BYTES } = window.CDG;
  const examples = window.TraceExamples;
  let data, included, selected, result, settings, imported;

  function element(tag, text, className) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function fmt(value) {
    return Math.abs(value) >= 10000 ? value.toExponential(2) : value.toFixed(2);
  }

  function delta(value) {
    return (value > 0 ? '+' : '') + fmt(value);
  }

  function traceName(i) {
    return 'T' + String(i + 1).padStart(2, '0');
  }

  function choose(input, index = -1) {
    const next = readData(input);
    if (index < 0) imported = next;
    data = next;
    included = data.included?.slice() || data.traces.map(() => true);
    selected = index < 0 ? included.indexOf(true) : examples[index].focus;
    $('samples').replaceChildren(...[...examples, ...(imported ? [imported] : [])].map((sample, i) => {
      const id = i < examples.length ? i : -1;
      const button = element('button', sample.name || 'Imported question');
      button.setAttribute('aria-pressed', index === id);
      button.onclick = () => {
        choose(sample, id);
        $('samples').children[i].focus();
      };
      return button;
    }));
    $('source').textContent = index >= 0 ? 'Synthetic example' : data.synthetic ? 'Imported · synthetic' : 'Imported data';
    $('question').textContent = data.question;
    $('reveal').hidden = !(data.reference || data.solution);
    result = null;
    showSolution(false);
    $('rows').replaceChildren(...data.traces.map((trace, i) => {
      const row = element('div', '', 'trace columns');
      const check = element('input', '');
      check.type = 'checkbox';
      check.setAttribute('aria-label', 'Include ' + traceName(i) + ' in both votes');
      check.onchange = () => {
        included[i] = check.checked;
        if (!included[selected]) selected = included.indexOf(true);
        recalculate();
      };
      const button = element('button', '');
      button.append(element('span', traceName(i)), element('span', trace.extracted_answer), element('span', ''), element('span', ''));
      button.onclick = () => inspect(i);
      row.append(check, button);
      return row;
    }));
    $('rows').scrollTop = 0;
    setSettings(data.settings || DEFAULTS);
  }

  function showSolution(open) {
    $('reveal').textContent = open ? 'Hide answer' : 'Check answer';
    $('reveal').setAttribute('aria-expanded', open);
    $('solution').hidden = !open;
    if ($('traceNote')) $('traceNote').hidden = !open;
    if (result) updateMarks();
    $('solution').textContent = open ?
      [data.reference ? 'Reference answer · ' + data.reference : '', data.solution].filter(Boolean).join('   —   ') : '';
  }

  // Only compare with a supplied reference after the visitor requests it.
  // The reference is never passed to the voting functions.
  function updateMarks() {
    const show = !$('solution').hidden && Boolean(data.reference);
    for (const rule of ['majority', 'cdg']) {
      const mark = $(rule + 'Mark');
      const match = result[rule].answer === data.reference;
      const box = $(rule).parentElement;
      mark.hidden = !show;
      mark.textContent = show ? (match ? 'Correct' : 'Incorrect') : '';
      if (show) box.dataset.match = String(match);
      else delete box.dataset.match;
    }
  }

  function setSettings(s) {
    $('alpha').value = s.alpha;
    $('beta').value = s.beta;
    $('window').value = s.position_pct;
    recalculate();
  }

  function recalculate() {
    settings = { alpha: +$('alpha').value, beta: +$('beta').value, position_pct: +$('window').value };
    $('betaValue').textContent = settings.beta;
    $('beta').setAttribute('aria-valuetext',settings.beta === 0 ? '0, ignore confidence change' : settings.beta + ' times the confidence change');
    for (const [id,b] of [['light',3],['heavy',10]]) {
      $(id).setAttribute('aria-pressed',settings.beta===b && settings.alpha===0.5 && settings.position_pct===10);
    }
    result = compare(data.traces, included, settings);
    const { majority, cdg, answers, stats } = result;
    const total = included.filter(Boolean).length;
    for (const [id, item] of [['majority', majority], ['cdg', cdg]]) {
      $(id).textContent = item.answer;
      $(id).classList.toggle('long', item.answer.length > 7);
    }
    updateMarks();
    $('count').textContent = majority.count + ' of ' + total + (total === 1 ? ' vote' : ' votes') + (majority.tied ? ' · tie' : '');
    $('score').textContent = 'Score ' + fmt(cdg.score) + (cdg.tied ? ' · tie' : '');
    $('active').textContent = total + ' of ' + included.length + ' active' +
      (total === 1 ? ' · Keep one active to compare votes.' : ' · Gain = tail − head');
    $('all').disabled = total === included.length;
    Array.from($('rows').children).forEach((row, i) => {
      const [box, button] = row.children;
      box.checked = included[i];
      box.disabled = total === 1 && included[i];
      const { gain, score } = stats[i];
      button.children[2].textContent = delta(gain);
      button.children[2].className = gain < 0 ? 'down' : 'up';
      button.children[3].textContent = fmt(score);
      button.setAttribute('aria-label', 'Inspect ' + traceName(i) + ', answer ' + data.traces[i].extracted_answer +
        ', gain ' + delta(gain) + ', score ' + fmt(score) + (included[i] ? '' : ', excluded'));
    });
    $('scores').replaceChildren(...answers.map(a => {
      const row = element('tr', '');
      row.append(element('td', a.answer), element('td', String(a.count), a.answer === majority.answer ? 'winner' : ''),
        element('td', fmt(a.average)), element('td', fmt(a.score), a.answer === cdg.answer ? 'winner' : ''));
      return row;
    }));
    const tie = majority.tied || cdg.tied ? ' A tie was resolved by first appearance.' : '';
    $('verdict').textContent = (majority.answer === cdg.answer ?
      'Both rules choose ' + cdg.answer + '.' :
      'Majority vote chooses ' + majority.answer + '. CDG gives ' + cdg.answer + ' the highest score.') +
      tie + ' Scores are rounded for display.';
    inspect(selected);
  }

  function inspect(i) {
    selected = i;
    Array.from($('rows').children).forEach((row, k) => {
      row.lastChild.setAttribute('aria-pressed', k === selected);
    });
    const t = data.traces[i];
    const s = result.stats[i];
    $('traceLabel').textContent = traceName(i) + '  /  ' + t.extracted_answer + (included[i] ? '' : '  ·  Excluded');
    const metrics = element('div', '', 'metrics');
    for (const [label, value] of [['Head', fmt(s.head)], ['Tail', fmt(s.tail)], ['Mean', fmt(s.average)], ['Gain', delta(s.gain)]]) {
      const metric = element('div', label);
      metric.append(element('span', value));
      metrics.append(metric);
    }
    $('detail').replaceChildren(metrics);
    if (t.note) {
      const note = element('p', t.note);
      note.id = 'traceNote';
      note.hidden = !$('reveal').hidden && $('solution').hidden;
      $('detail').append(note);
    }
    $('detail').append(element('p', 'Trace score = ' + fmt(s.average) + ' + ' + settings.beta +
      ' × (' + delta(s.gain) + ') ≈ ' + fmt(s.score) + '.'));
    draw();
  }

  function draw() {
    const chart = $('chart');
    const w = chart.clientWidth;
    const h = chart.clientHeight;
    if (!w || !h) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    function add(name, attrs, text) {
      const node = document.createElementNS(svg.namespaceURI, name);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (text != null) node.textContent = text;
      svg.append(node);
      return node;
    }
    const n = data.traces[selected].confs.length;
    const size = result.stats[selected].size;
    add('title', {}, traceName(selected) + ' · ' + n + ' values. Shaded windows cover ' + size + ' values each.');
    svg.setAttribute('role', 'img');
    const indices = included.map((_,i) => i).filter(i => included[i] && i !== selected);
    indices.push(selected);
    let min = Infinity, max = -Infinity;
    for (const i of indices) {
      for (const x of data.traces[i].confs) {
        if (x < min) min = x;
        if (x > max) max = x;
      }
    }
    const range = max - min || Math.max(1, max * 0.2);
    const lo = Math.max(0, min - range * 0.11), hi = max + range * 0.11;
    const labels = Array.from({length: 5}, (_, i) => {
      const value = lo + (hi - lo) * i / 4;
      return value >= 10000 ? value.toExponential(1) : value.toFixed(hi - lo < 1 ? 3 : 1);
    });
    const left = Math.max(...labels.map(s => s.length)) * 7 + 13;
    const width = w - left - 19, top = 27, bottom = h - 29;
    const X = q => left + width * q;
    const Y = value => bottom - (bottom - top) * ((value - lo) / (hi - lo));
    const windowFraction = size / n;
    for (const [start, name, fill] of [[0,'Head','#f8e7da'],[1-windowFraction,'Tail','#def0ea']]) {
      add('rect', { x: X(start), y: top, width: width * windowFraction, height: bottom-top, fill });
      add('text', { x: X(start + windowFraction/2), y: 16, 'text-anchor':'middle' }, name);
    }
    labels.forEach((label,i) => {
      const y = bottom - (bottom-top) * i/4;
      add('line', {x1: left, y1:y, x2:X(1), y2:y, stroke:'#d0dcd6', 'stroke-dasharray':i ? '3 4' : 'none'});
      add('text', { x:left-8, y:y+4, 'text-anchor':'end' }, label);
      add('text', { x:X(i/4), y:h-7, 'text-anchor':'middle' }, (25*i)+'%');
    });
    // Display up to 200 equally spaced positions. Scoring always uses the complete series.
    for (const i of indices) {
      const series = data.traces[i].confs;
      const m = Math.min(series.length, 200);
      const dots = Array.from({length:m}, (_, p) => {
        const j = Math.round(p*(series.length-1)/(m-1));
        return [X((j + 0.5) / series.length), Y(series[j])];
      });
      const points = dots.map(pair => pair.join(',')).join(' ');
      const active = i === selected;
      const color = active ? (included[i] ? '#00665d' : '#ae4b22') : '#849c98';
      add('polyline', { points, stroke:color, 'stroke-width':active ? 2.8 : 1.5, 'stroke-linejoin':'round',
        opacity:active ? 1 : 0.52, fill:'none', 'stroke-dasharray':included[i] ? 'none' : '5 3' });
      if (active && m <= 45) {
        dots.forEach(([cx,cy]) => add('circle',{cx,cy,r:3.5,fill:color,stroke:'#fffefa','stroke-width':1.3}));
      }
      const hit = add('polyline', {points,fill:'none',stroke:'transparent','stroke-width':12,class:'line'});
      const title = document.createElementNS(svg.namespaceURI, 'title');
      title.textContent = traceName(i) + ' · ' + data.traces[i].extracted_answer;
      hit.append(title);
      hit.onclick = () => inspect(i);
    }
    chart.replaceChildren(svg);
  }

  $('reveal').onclick = () => showSolution($('solution').hidden);
  $('light').onclick = () => setSettings(DEFAULTS);
  $('heavy').onclick = () => setSettings({...DEFAULTS, beta:10});
  $('restoreVote').onclick = () => choose(examples[0], 0);
  $('reset').onclick = () => setSettings(DEFAULTS);
  $('all').onclick = () => { included.fill(true); recalculate(); };
  for (const id of ['beta','alpha','window']) $(id).oninput = recalculate;
  $('dataButton').onclick = () => {
    $('error').textContent = '';
    $('file').value = '';
    $('dataDialog').showModal();
  };
  $('close').onclick = () => $('dataDialog').close();
  $('download').onclick = () => {
    const json = JSON.stringify({ ...data, included, settings });
    const url = URL.createObjectURL(new Blob([json], {type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reasoning-traces.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $('file').onchange = async () => {
    const file = $('file').files[0];
    if (!file) return;
    $('error').textContent = '';
    try {
      if (file.size > MAX_BYTES) throw new Error('Choose a JSON file up to 8 MiB.');
      const payload = JSON.parse(await file.text());
      if (!$('dataDialog').open || $('file').files[0] !== file) return;
      choose(payload);
      $('dataDialog').close();
    } catch (e) {
      $('error').textContent = e instanceof SyntaxError ? 'Invalid JSON. Check the file format.' : e.message;
      $('file').value = '';
    }
  };
  choose(examples[0], 0);
  new ResizeObserver(draw).observe($('chart'));
})();

// Published aggregates only. The synthetic sandbox above never reads these as individual traces.
// arXiv 2605.25244, Fig. 2 [mean, error-bar half-height], Table 5 (AIME 2025 gains),
// Table 1 rows and columns in print order. Use printed averages, not means of rounded cells.
(() => {
  const { models, labels, overall } = {"models": {"DeepSeek-R1-8B": {"beta": 10, "accuracy": [[86.5, 90.0, 90.0, 93.3, 93.3, 90.0, 93.3], [77.5, 83.3, 83.3, 83.3, 90.0, 83.3, 93.3], [79.7, 93.3, 93.3, 93.3, 93.3, 93.3, 93.3], [59.5, 70.0, 70.0, 83.3, 76.7, 70.0, 83.3], [75.8, 84.2, 84.2, 88.3, 88.3, 84.2, 90.8]], "correct": [[16.666, 1.617], [16.516, 1.516], [16.745, 1.458], [16.794, 1.39], [16.826, 1.31], [16.792, 1.278], [16.769, 1.308], [16.766, 1.328], [16.74, 1.316], [17.634, 1.25]], "incorrect": [[15.566, 1.556], [15.71, 1.468], [15.983, 1.426], [15.986, 1.332], [15.745, 1.332], [15.411, 1.395], [15.002, 1.45], [14.6, 1.497], [14.276, 1.62], [14.274, 2.016]], "gains": [[0.98, -1.53], [0.97, -1.29], [0.85, -1.52], [0.73, -0.96]]}, "Gemma-3-27B": {"beta": 3, "accuracy": [[31.5, 50.0, 50.0, 53.3, 56.7, 50.0, 56.7], [24.7, 30.0, 30.0, 46.7, 33.3, 30.0, 40.0], [35.9, 40.0, 40.0, 46.7, 46.7, 43.3, 46.7], [10.8, 20.0, 20.0, 13.3, 23.3, 20.0, 23.3], [25.7, 35.0, 35.0, 40.0, 40.0, 35.8, 41.7]], "correct": [[19.065, 1.589], [19.454, 2.371], [19.615, 2.249], [19.261, 2.106], [19.881, 2.258], [20.502, 2.368], [20.779, 2.986], [20.988, 3.054], [21.211, 3.293], [20.459, 2.478]], "incorrect": [[18.255, 2.131], [18.051, 2.896], [17.556, 2.946], [17.096, 2.885], [16.792, 2.885], [16.493, 2.9], [16.046, 2.877], [15.721, 2.874], [15.487, 2.89], [15.914, 2.659]], "gains": [[0.72, -1.53], [1.39, -2.34], [0.33, -2.37], [-0.04, -3.06]]}, "gpt-oss-20B": {"beta": 10, "accuracy": [[77.9, 93.3, 93.3, 93.3, 93.3, 93.3, 93.3], [71.1, 90.0, 90.0, 90.0, 90.0, 90.0, 93.3], [64.8, 80.0, 83.3, 83.3, 83.3, 83.3, 83.3], [52.2, 66.7, 70.0, 73.3, 70.0, 70.0, 73.3], [66.5, 82.5, 84.2, 85.0, 84.2, 84.2, 85.8]], "correct": [[10.014, 1.891], [10.127, 1.941], [10.278, 1.925], [10.429, 1.896], [10.557, 1.945], [10.503, 1.986], [10.55, 2.055], [11.015, 2.22], [11.892, 2.353], [13.145, 2.267]], "incorrect": [[9.161, 1.643], [9.47, 1.891], [9.651, 1.921], [9.736, 1.917], [9.812, 1.898], [9.909, 1.869], [9.969, 1.875], [10.046, 1.892], [10.183, 1.909], [10.902, 2.021]], "gains": [[3.24, 2.01], [3.13, 1.74], [2.97, 2.12], [2.46, 1.41]]}, "QwQ-32B": {"beta": 3, "accuracy": [[81.7, 86.7, 90.0, 86.7, 90.0, 90.0, 90.0], [71.6, 76.7, 76.7, 76.7, 76.7, 76.7, 76.7], [76.8, 80.0, 80.0, 86.7, 86.7, 80.0, 90.0], [48.7, 56.7, 56.7, 63.3, 63.3, 56.7, 63.3], [69.7, 75.0, 75.9, 78.3, 79.2, 75.8, 80.0]], "correct": [[14.754, 2.611], [14.113, 2.48], [14.072, 2.225], [13.96, 2.19], [13.928, 2.328], [13.738, 2.281], [13.3, 2.057], [13.043, 2.171], [13.642, 3.592], [17.415, 4.564]], "incorrect": [[12.465, 1.584], [12.348, 1.467], [12.252, 1.386], [12.094, 1.42], [11.755, 1.479], [11.381, 1.461], [11.029, 1.403], [10.758, 1.348], [10.507, 1.335], [12.073, 2.181]], "gains": [[2.89, -0.8], [2.66, -0.39], [2.39, -1.02], [1.71, -1.0]]}}, "overall": [59.4, 69.2, 69.8, 72.9, 72.9, 70.0, 74.6], "labels": ["AIME 2024", "AIME 2025", "BRUMO 2025", "HMMT 2025", "Average"]};
  const get = id => document.getElementById(id);
  const sign = (x, places=1) => (x > 0 ? '+' : '') + x.toFixed(places);
  const plot = get('paperPlot');
  function graph() {
    if (!plot.clientWidth) return;
    const model = models[get('model').value], spread = get('spread').checked;
    const width = plot.clientWidth, h = 224, left = 36, right = width - 15;
    const groups = [model.correct,model.incorrect];
    const lo = Math.floor(Math.min(...groups.flat().map(([y,e])=>y-(spread?e:0))))-0.25;
    const hi = Math.ceil(Math.max(...groups.flat().map(([y,e])=>y+(spread?e:0))))+0.25;
    const X = i=>left + i*(right-left)/9, Y = v=>h-26-(v-lo)/(hi-lo)*(h-45);
    const step = Math.ceil((hi-lo)/6);
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('width',width);
    svg.setAttribute('height',h);
    function node(tag,attrs,text) {
      const n = document.createElementNS(svg.namespaceURI,tag);
      for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
      if (text != null) n.textContent = text;
      svg.append(n);
      return n;
    }
    for (let y=Math.ceil(lo); y<hi; y+=step) {
      node('line',{x1:left-4,x2:right,y1:Y(y),y2:Y(y),stroke:'#d9e1dc'});
      node('text',{x:left-10,y:Y(y)+4,'text-anchor':'end'},y);
    }
    for (let i=0;i<10;i++) node('text',{x:X(i),y:h-5,'text-anchor':'middle'},i+1);
    node('text',{x:1,y:11},'Mean confidence');
    groups.forEach((series,g)=>{
      const color = g ? '#a44827' : '#006957';
      if (spread) series.forEach(([v,e],i)=>{
        const x=X(i)+(g?2:-2), top=Y(v+e), bottom=Y(v-e);
        node('path',{d:'M'+x+' '+top+'V'+bottom+' M'+(x-3)+' '+top+'h6 M'+(x-3)+' '+bottom+'h6',stroke:color,opacity:0.52});
      });
      const px = i=>X(i)+(spread?(g?2:-2):0);
      node('polyline',{points:series.map(([v],i)=>px(i)+','+Y(v)).join(' '),fill:'none',stroke:color,'stroke-width':2.3,'stroke-dasharray':g?'6 3':'none'});
      series.forEach(([v],i)=>{
        const dot=g?node('rect',{x:px(i)-3.5,y:Y(v)-3.5,width:7,height:7,fill:color}):node('circle',{cx:px(i),cy:Y(v),r:4,fill:color});
        const title=document.createElementNS(svg.namespaceURI,'title');
        title.textContent='Bin '+(i+1)+' · '+(g?'Incorrect':'Correct')+' ≈ '+v.toFixed(2);
        dot.append(title);
      });
    });
    plot.setAttribute('aria-label',get('model').value+' on AIME 2025. Approximate mean confidence across ten bins. '+
      groups.map((s,g)=>(g?'Incorrect ':'Correct ')+s.map(([v])=>v.toFixed(2)).join(', ')).join('. '));
    plot.replaceChildren(svg);
  }
  function results() {
    const m=models[get('model').value], b=Number(get('baseline').value);
    get('params').textContent='α = 0.5    ·    β = '+m.beta+'    ·    P = 10%';
    const [yes,no]=m.gains[1];
    get('gainText').textContent='Mean gain was '+sign(yes,2)+' for correct traces and '+sign(no,2)+' for incorrect traces.'+
      (no>0?' Both groups gained confidence.':'');
    const label=['Pass@1','Majority','DC-Mean','DC-Tail','α = 1','β = 0'][b];
    get('baseName').textContent=label;
    get('measurements').replaceChildren(...m.accuracy.map((row,i)=>{
      const tr=document.createElement('tr');
      for (const v of [labels[i],row[b].toFixed(1),row[6].toFixed(1),sign(row[6]-row[b])]) {
        const td=document.createElement('td');
        td.textContent=v;
        tr.append(td);
      }
      return tr;
    }));
    get('overall').textContent='Across all four models and benchmarks, CDG averaged '+overall[6].toFixed(1)+'% versus '+overall[b].toFixed(1)+'% for '+get('baseline').selectedOptions[0].text+' ('+sign(overall[6]-overall[b])+' pp).';
    graph();
  }
  function mode(voting,focus=false) {
    get('voting').hidden=!voting;
    get('evidence').hidden=voting;
    get('votingButton').setAttribute('aria-pressed',voting);
    get('evidenceButton').setAttribute('aria-pressed',!voting);
    if (focus) {get('votingButton').focus(); get('votingButton').scrollIntoView({block:'start'});}
    if (!voting) results();
  }
  get('votingButton').onclick=()=>mode(true);
  get('tryVote').onclick=()=>{get(models[get('model').value].beta===10?'heavy':'light').click();mode(true,true);};
  get('evidenceButton').onclick=()=>mode(false);
  get('restore').onclick=()=>{
    get('model').selectedIndex=0;
    get('spread').checked=false;
    get('baseline').selectedIndex=0;
    results();
  };
  get('model').onchange=results;
  get('spread').onchange=graph;
  get('baseline').onchange=results;
  new ResizeObserver(graph).observe(plot);
  mode(location.hash==='#voting');
})();
