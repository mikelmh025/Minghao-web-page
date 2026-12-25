const filter = document.querySelector('.filter');
if (filter) {
  filter.hidden = false;
  const field = document.getElementById('query');
  const topic = document.getElementById('topic');
  const works = [...document.querySelectorAll('[data-topic]')];
  // Citation fields (e.g. editors) should not change title and author searches.
  const labels = new Map(works.map(el => {
    const text = el.cloneNode(true);
    text.querySelector('.bibtex')?.remove();
    return [el, [text.textContent, el.dataset.year, el.dataset.topic].join(' ').toLowerCase()];
  }));
  const other = document.querySelector('.other');
  let wasOpen = other.open;
  let filtering = false;
  function update() {
    const words = field.value.toLowerCase().trim().split(/\s+/);
    let n = 0;
    for (const el of works) {
      const label = labels.get(el);
      el.hidden = (topic.value !== '' && topic.value !== el.dataset.topic) || !words.every(word => label.includes(word));
      if (!el.hidden) n++;
    }
    for (const year of document.querySelectorAll('.year')) year.hidden = !year.querySelector('article:not([hidden])');
    const active = Boolean(field.value.trim() || topic.value);
    if (active && !filtering) wasOpen = other.open;
    const matches = other.querySelectorAll('article:not([hidden])').length;
    other.querySelector('summary span').textContent = matches;
    other.hidden = !matches;
    if (active) other.open = !other.hidden;
    else if (filtering) other.open = wasOpen;
    filtering = active;
    document.getElementById('count').textContent = n + (n === 1 ? ' work' : ' works');
    document.getElementById('empty').hidden = n > 0;
  }
  field.addEventListener('input',update);
  topic.addEventListener('change',update);
  document.getElementById('reset').addEventListener('click', () => {field.value = topic.value = ''; update();field.focus()});
  function revealPaper() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !other.contains(target) || target === other) return;
    other.open = true;
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', revealPaper);
  update();
  revealPaper();
}

const viewer = document.getElementById('viewer');
if (viewer && typeof viewer.showModal === 'function') {
  for (const link of document.querySelectorAll('.paper-figure')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const source = viewer.querySelector('.source');
      const paper = link.closest('article').querySelector('a[data-paper]');
      source.hidden = !paper;
      if (paper) source.href = paper.href;
      else source.removeAttribute('href');
      viewer.querySelector('.original').href = link.href;
      viewer.querySelector('img').src = link.href;
      viewer.querySelector('figcaption').textContent = link.querySelector('img').alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
}

const replay = document.querySelector('.replay');
if (replay) {
  const player = replay.querySelector('video');
  const play = replay.querySelector('button');
  player.controls = false;
  play.hidden = false;
  function restoreControls() {
    play.hidden = true;
    player.controls = true;
  }
  play.addEventListener('click', async () => {
    restoreControls();
    player.focus();
    try {
      await player.play();
    } catch {
      // Keep native controls available if a device blocks playback.
      restoreControls();
    }
  });
  player.addEventListener('play', restoreControls);
}
