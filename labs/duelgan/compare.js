(() => {
  const el = id => document.getElementById(id);
  const method = el('method'), seed = el('seed'), table = el('ranking');
  const stages = ['rebuild', 'bounded', 'ema'];
  const labels = ['Rebuild', 'Bounded', 'Generator EMA'];
  let sort = 'ema';
  for (const [id, name] of Object.entries(methods)) method.add(new Option(name, id));

  function display() {
    const m = method.value, i = Number(seed.value);
    const duel = m === 'soft-arc' || m === 'hard-arc';
    const reused = !duel && !['gan', 'two'].includes(m);
    el('grids').replaceChildren(...stages.map((stage, k) => {
      const fig = document.createElement('figure');
      const pic = new Image(274, 274), caption = document.createElement('figcaption');
      pic.src = 'samples/' + (reused && k === 1 ? 'rebuild' : stage) + '-' + m + '-' + i + '.png';
      pic.alt = methods[m] + ', ' + labels[k] + ', seed ' + i + ', 64 samples';
      caption.textContent = labels[k] + ' · ' + scores[stage][m].values[i].toFixed(2);
      fig.append(pic, caption);
      return fig;
    }));
    el('detail').textContent = reused
      ? 'This method has no peer term. Its first two columns use the same checkpoint.'
      : duel ? 'The middle grid uses bounded peer training. The last two grids use the same run, before and after averaging the generator weights.'
             : 'This control has no peer loss. The first two grids come from separate training runs with the same seed.';
    el('weights').hidden = !duel;
    if (duel) el('weights').href = 'https://huggingface.co/mikelmh025/DuelGAN/resolve/main/stl10-' + m.split('-')[0] + '-' + i + '.safetensors?download=true';
    for (const btn of table.querySelectorAll('[data-method]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.method === m));
    }
  }

  function order(stage) {
    sort = stage;
    for (const btn of table.querySelectorAll('[data-sort]')) {
      btn.parentElement.setAttribute('aria-sort', btn.dataset.sort === sort ? 'ascending' : 'none');
    }
    const ordered = Object.keys(methods).sort((a, b) => scores[sort][a].avg - scores[sort][b].avg);
    const body = table.tBodies[0];
    body.replaceChildren();
    ordered.forEach((m, j) => {
      const row = body.insertRow(), button = document.createElement('button');
      button.textContent = (j + 1) + '. ' + methods[m];
      button.dataset.method = m;
      button.onclick = () => { method.value = m; display(); el('samples').scrollIntoView(); method.focus({preventScroll:true}); };
      row.insertCell().append(button);
      for (const s of stages) row.insertCell().textContent = scores[s][m].avg.toFixed(2);
    });
    display();
  }
  function reset() { method.value = 'soft-arc'; seed.value = '0'; order('ema'); }
  for (const btn of table.querySelectorAll('[data-sort]')) btn.onclick = () => order(btn.dataset.sort);
  method.onchange = seed.onchange = display;
  el('reset').onclick = reset;
  reset();
})();
