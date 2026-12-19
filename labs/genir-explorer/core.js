// Core data paths stay independent of the browser for repeatable tests.
const Explorer = (() => {
  function ranking(scores, id) {
    if (!scores) return null;
    const rows = Object.entries(scores).sort(([a,x],[b,y]) => y-x || a.localeCompare(b));
    return {rows, rank: rows.findIndex(([key]) => key === id) + 1};
  }

  function parse(data) {
    if (!Array.isArray(data?.rounds) || !data.rounds.length || data.rounds.length > 101)
      throw new Error('Choose a GenIR dialogue with 1 to 101 rounds.');
    const text = value => typeof value === 'string' ? value.trim().slice(0, 30000) : '';
    const byNumber = new Map();
    for (const entry of data.rounds) {
      const n = entry?.round;
      if (!Number.isInteger(n) || n < 0 || n > 100 || byNumber.has(n))
        throw new Error('Each round needs a unique integer from 0 to 100.');
      byNumber.set(n, {round:n, caption:text(entry.caption), comparison:text(entry.comparison),
        path:text(entry.generated_image_path), rank:Number.isSafeInteger(entry.rank) && entry.rank>0 ? entry.rank : null});
    }
    const id=String(data.image_id ?? 'Local sample').slice(0,60);
    return {id, name:id, targetPath:text(data.original_image_path), local:true,
      rounds:Array.from({length: Math.max(...byNumber.keys())+1}, (_,round) =>
        byNumber.get(round) || {round,missing:true})};
  }

  // Match filenames only. JSON never controls a network address or file read.
  function bind(item, files, makeURL) {
    const images = new Map();
    for (const file of files) {
      if (!/\.(png|jpe?g|webp)$/i.test(file.name) || !file.size) continue;
      if (file.size > 16*1024*1024) throw new Error('Images must be smaller than 16 MB each.');
      const key = file.name.toLowerCase();
      if (images.has(key)) throw new Error('Duplicate image name. Select one sample at a time.');
      images.set(key, file);
    }
    const resolve=(path, fallback) => {
      const name=(path||'').split(/[\\/]/).pop().toLowerCase();
      const file=images.get(name) || images.get(fallback);
      return file ? makeURL(file) : null;
    };
    item.target=resolve(item.targetPath,'original.jpg');
    for(const r of item.rounds) r.file=resolve(r.path,'generated_'+r.round+'.jpg');
    return item;
  }
  return {ranking,parse,bind};
})();
if(typeof module!=='undefined') module.exports=Explorer;
