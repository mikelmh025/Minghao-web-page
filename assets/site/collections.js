// Preserve existing project URLs and let readers use the browser's Back button.
// Without JS all sections are visible and the index works as ordinary anchors.
(() => {
  const page = document.querySelector('.folio');
  const sections = Array.from(page.querySelectorAll('.collection'));
  const links = page.querySelectorAll('.demo-index a');
  function showSection() {
    const hash = location.hash === '#teaching' ? '#demos' : location.hash;
    const target = document.getElementById(hash.slice(1));
    const active = target?.closest('.collection') || sections[0];
    for (const section of sections) section.hidden = section !== active;
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    page.classList.add('filtered');
    if (target && active.contains(target)) {
      if (target.tagName === 'DETAILS') target.open = true;
      if (target === active || target === active.firstElementChild || target.id === 'world') {
        window.scrollTo(0,0);
      } else {
        target.scrollIntoView({block:'start'});
      }
    }
  }
  showSection();
  window.addEventListener('hashchange',showSection);
})();

// Local miniature of the multi-select example. Never submit or store answers.
(() => {
  const sample = document.querySelector('.sample-task');
  const buttons = Array.from(sample.querySelectorAll('button'));
  const report = sample.querySelector('output');
  for (const button of buttons) {
    button.onclick = () => {
      button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
      const marked = buttons.filter(b=>b.getAttribute('aria-pressed')==='true');
      const solved = marked.length===2 && marked.every(b=>b.getAttribute('aria-label').startsWith('Coral'));
      report.textContent = solved ? 'Correct · square and triangle' : marked.length<2 ?
        (marked.length ? 'Select one more shape' : 'Select two shapes') : 'Try again · select only coral shapes';
    };
  }
})();
