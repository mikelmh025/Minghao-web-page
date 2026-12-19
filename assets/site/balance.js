(() => {
  const slider = document.getElementById('ratio');
  const chart = document.getElementById('bars');
  const total = document.getElementById('total');
  const format = new Intl.NumberFormat('en-US');
  function draw() {
    const ratio = Number(slider.value) / 100;
    document.getElementById('ratioLabel').textContent = ratio.toFixed(2);
    // Same target counts as get_cls_num for ten classes with 5,000 examples each.
    const counts = Array.from({length: 10}, (_, i) => Math.floor(5000 * ratio ** (i / 9)));
    chart.replaceChildren(...counts.map((n, i) => {
      const bar = document.createElement('div');
      bar.style.setProperty('--height', (n / 50) + '%');
      const label = document.createElement('span');
      label.textContent = format.format(n);
      bar.append(label);
      bar.title = 'Class ' + (i + 1) + ' · ' + format.format(n);
      return bar;
    }));
    chart.setAttribute('aria-label', 'Images in classes 1 to 10, in order. ' + counts.join(', '));
    const keep = counts.reduce((a, b) => a + b, 0);
    total.textContent = format.format(keep) + ' of 50,000 images retained · ' + (keep / 500).toFixed(1) + '%';
  }
  slider.addEventListener('input', draw);
  draw();
})();
