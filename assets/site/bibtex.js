for (const panel of document.querySelectorAll('details.bibtex')) {
  const actions = panel.querySelector('.bibtex-actions');
  const source = panel.querySelector('pre');
  const entry = source.textContent.trim();
  const status = actions.querySelector('[role="status"]');
  actions.querySelector('a').href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(entry + '\n');
  actions.hidden = false;
  let timer;
  actions.querySelector('button').addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(entry);
      status.textContent = 'Copied';
    } catch {
      source.focus();
      window.getSelection().selectAllChildren(source);
      status.textContent = 'Selected. Copy with Ctrl+C or ⌘C.';
    }
    timer = setTimeout(() => { status.textContent = ''; }, 3000);
  });
}
