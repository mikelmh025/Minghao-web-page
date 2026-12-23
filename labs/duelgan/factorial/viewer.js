(() => {
  const root = document.getElementById('ablation');
  const controls = root.querySelectorAll('button');
  const grid = root.querySelector('#factor-grids');
  const observation = root.querySelector('#factor-observation');
  const labels = [['00', 'Neither'], ['10', 'Bound only'], ['01', 'Pairs only'], ['11', 'Both']];
  let seed = '0';
  let stage = 'raw';

  function show() {
    const table = softDuelFid[stage];
    controls.forEach(b => b.setAttribute('aria-pressed',
      String(b.dataset.run === seed || b.dataset.stage === stage)));
    grid.innerHTML = labels.map(([id, label]) => {
      const values = table[id];
      const mean = values.reduce((a, b) => a + b) / values.length;
      const sd = Math.sqrt(values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (values.length - 1));
      const path = `factorial/${id}-${seed}-${stage}.png`;
      return `<figure><a href="${path}"><img width="274" height="274" loading="lazy"
        src="${path}" alt="Soft Duel, ${label}, seed ${seed}, ${stage} weights"></a>
        <figcaption><strong>${label}</strong><b>${values[seed].toFixed(2)}</b>
        <small>Mean ${mean.toFixed(2)} ± ${sd.toFixed(2)}</small></figcaption></figure>`;
    }).join('');
    const delta = table['11'][seed] - table['10'][seed];
    const note = seed === '0' ? ' The repeated stripes in the first grid drive up the baseline mean.' : '';
    observation.textContent = `Seed ${seed} · ${stage === 'ema' ? 'EMA' : 'Raw'} — With the bound in place, averaging over pairs ${delta < 0 ? 'lowered' : 'raised'} FID by ${Math.abs(delta).toFixed(2)}.${note}`;
  }

  controls.forEach(b => b.addEventListener('click', () => {
    seed = b.dataset.run ?? seed;
    stage = b.dataset.stage ?? stage;
    show();
  }));
  show();
})();
