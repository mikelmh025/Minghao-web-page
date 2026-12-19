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
    $('source').textContent = data.synthetic ? 'Synthetic example' : 'Imported data';
    $('question').textContent = data.question;
    $('reveal').hidden = !(data.reference || data.solution);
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
    $('solution').textContent = open ?
      [data.reference ? 'Reference answer · ' + data.reference : '', data.solution].filter(Boolean).join('   —   ') : '';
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
    result = compare(data.traces, included, settings);
    const { majority, cdg, answers, stats } = result;
    const total = included.filter(Boolean).length;
    for (const [id, item] of [['majority', majority], ['cdg', cdg]]) {
      $(id).textContent = item.answer;
      $(id).classList.toggle('long', item.answer.length > 7);
    }
    $('count').textContent = majority.count + ' of ' + total + ' votes' + (majority.tied ? ' · tie' : '');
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
    if (t.note) $('detail').append(element('p', t.note));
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
