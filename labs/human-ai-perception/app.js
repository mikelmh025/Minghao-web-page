"use strict";
const $ = (id) => document.getElementById(id);
const { methods, classes } = study;
const fmt = (x) => x.toLocaleString("en-US");
const pct = (v) => (100 * v).toFixed(2) + "%";
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const indices = new Int32Array(bytes(study.index).buffer),
  N = indices.length;
const rows = (a) => Array.from({ length: a.length / N }, (_, i) => a.subarray(i * N, (i + 1) * N));
const [truth, ...humans] = rows(bytes(study.labels));
const humanNames = ["Human 1", "Human 2", "Human 3", "Aggregate"];
const ids = (n) => Array.from({ length: n }, (_, i) => i);
const shorts = ["plane", "car", ...classes.slice(2)];
let models, confidence, correct, total, bins;
function options(el, names, all) {
  el.replaceChildren();
  if (all) el.add(new Option(all, -1));
  names.forEach((name, i) => el.add(new Option(name, i)));
}
function chooseVariant(name) {
  models = rows(bytes(study[name].votes));
  confidence = rows(new Float32Array(bytes(study[name].confidence).buffer));
  correct = models.map((p) => p.map((a, i) => +(a === truth[i])));
  total = truth.map((_, i) => correct.reduce((n, c) => n + c[i], 0));
  $("status").textContent = name === "vgg" ? "VGG CE and F-Div share the same class decisions." : "";
  clearMatches();
  figures.forEach(drawMatrix);
  computeBins();
  scoreTeam();
  showRow();
}
$("variant").onchange = () => {
  const name = $("variant").value;
  if (study[name]) return chooseVariant(name);
  $("restore").disabled = $("variant").disabled = true;
  $("status").textContent = "Loading experiment…";
  const script = document.createElement("script");
  script.src = "data/" + name + ".js";
  script.onload = () => {
    chooseVariant(name);
    $("restore").disabled = $("variant").disabled = false;
  };
  script.onerror = () => {
    alert("Experiment could not be loaded. Returning to the primary experiment.");
    $("variant").value = "rand1";
    chooseVariant("rand1");
    $("restore").disabled = $("variant").disabled = false;
  };
  document.head.append(script);
};

let selectedCell = 33;
let pinnedCell = selectedCell;
for (const id of ["row-class", "col-class"]) {
  options($(id), classes);
  $(id).value = 3;
  $(id).onchange = () => pinCell(10 * Number($("row-class").value) + Number($("col-class").value));
}
function pinCell(k) {
  const previous = pinnedCell;
  pinnedCell = k;
  $("row-class").value = Math.floor(k / 10);
  $("col-class").value = k % 10;
  inspect(k);
  for (const f of figures) f.pin(previous, k);
  $("cell-status").textContent = figures.map(f =>
    f.title + ", " + f.card.querySelector(".cellinfo span").innerText
  ).join(". ");
}
let matching = [];
const compact = window.matchMedia("(max-width: 780px)");
// Matched relative luminance at each row percentage, from light to dark.
const stops = [0, 5, 15, 30, 50, 80, 100];
const palettes = {
  hh: ["#fcfaf6", "#f5e3d0", "#e4bd97", "#ca885f", "#995735", "#773e23", "#4c2b1e"],
  mm: ["#f8fafd", "#dae8f1", "#a8c8df", "#749cbc", "#426c93", "#2e5071", "#1f354f"],
  mh: ["#fbf9fd", "#ebe3f2", "#d0bce1", "#a88cc4", "#795b98", "#604078", "#3d2c50"],
};
function cellColor(colors, fraction) {
  const v = 100 * fraction;
  const i = stops.findIndex((stop) => stop >= v);
  if (i === 0) return colors[0];
  const t = (100 * (v - stops[i - 1])) / (stops[i] - stops[i - 1]);
  return "color-mix(in srgb, " + colors[i] + " " + t + "%, " + colors[i - 1] + ")";
}
function figure(title, a, b) {
  const card = document.createElement("figure");
  card.dataset.kind = a + b;
  const scale = document.createElement("i");
  const colors = palettes[a + b].map((color, i) => color + " " + stops[i] + "%");
  scale.style.background = "linear-gradient(90deg," + colors.join(",") + ")";
  document.querySelector(".scales").append(scale);
  card.innerHTML = `
    <figcaption><button type="button" class="group-title">${title} <b></b></button>
      <div class="track"><i></i></div></figcaption>
    <div class="pair" hidden><select></select>×<select></select></div>
    <div class="matrix"></div>
    <div class="cellinfo"><span></span><a href="#sources"></a></div>`;
  $("matrices").append(card);
  const pair = [...card.querySelectorAll("select")];
  const config = { card, pair, a, b, title };
  card.querySelector(".group-title").onclick = () => selectGroup(config);
  card.querySelector(".cellinfo a").onclick = () => {
    pinCell(selectedCell);
    matching = [...config.examples[selectedCell]].sort((x, y) => x - y);
    $("subset-name").textContent =
      card.querySelector(".group-title").firstChild.textContent.trim() + " · " + cellLabel(selectedCell);
    $("row").value = matching[0] + 1;
    showRow();
  };
  pair.forEach((sel, i) => {
    const human = (i ? b : a) === "h";
    options(sel, human ? humanNames.slice(0, 3) : methods, human ? "All humans" : "All models");
    sel.setAttribute("aria-label", title + (i ? " column" : " row"));
    sel.onchange = () => {
      if (a === b && sel.value !== "-1" && pair[1 - i].value === sel.value) pair[1 - i].value = "-1";
      clearMatches();
      drawMatrix(config);
    };
  });
  return config;
}
const figures = [
  figure("Human × human", "h", "h"),
  figure("Model × model", "m", "m"),
  figure("Model × human", "m", "h"),
];

function selectGroup(active) {
  for (const { card } of figures) {
    const current = card === active.card;
    card.classList.toggle("selected", current);
    const tab = card.querySelector(".group-title");
    if (compact.matches) tab.setAttribute("aria-pressed", String(current));
    else tab.removeAttribute("aria-pressed");
    tab.disabled = !compact.matches;
  }
}
selectGroup(figures[1]);
compact.onchange = () => selectGroup(figures.find((f) => f.card.classList.contains("selected")));
$("filters").onclick = () => {
  const show = $("filters").getAttribute("aria-expanded") !== "true";
  $("filters").setAttribute("aria-expanded", String(show));
  $("filters").textContent = show ? "Hide filters" : "Filter pairs";
  for (const f of figures) f.card.querySelector(".pair").hidden = !show;
};
const cellLabel = (k) => shorts[Math.floor(k / 10)] + " × " + shorts[k % 10];
function inspect(k) {
  selectedCell = k;
  for (const f of figures) f.highlight?.(k);
}
function drawMatrix(config) {
  const { card, pair, a, b, title } = config;
  const arrays = (g) => (g === "h" ? humans.slice(0, 3) : models);
  const pick = (el, g) => (+el.value === -1 ? ids(arrays(g).length) : [+el.value]);
  const counts = new Uint32Array(100),
    sums = new Uint32Array(10);
  const examples = (config.examples = ids(100).map(() => new Set()));
  let joint = 0,
    same = 0;
  for (const i of pick(pair[0], a))
    for (const j of pick(pair[1], b)) {
      if (a === b && i === j) continue;
      const first = arrays(a)[i],
        second = arrays(b)[j];
      for (let k = 0; k < N; k++) {
        if (first[k] === truth[k] || second[k] === truth[k]) continue;
        const cell = first[k] * 10 + second[k];
        counts[cell]++;
        examples[cell].add(k);
        sums[first[k]]++;
        joint++;
        if (first[k] === second[k]) same++;
      }
    }
  const custom = pair.some((el) => el.value !== "-1");
  card.querySelector(".group-title").firstChild.textContent =
    (custom ? pair.map((el) => el.selectedOptions[0].textContent).join(" × ") : title) + " ";
  const badge = card.querySelector("b");
  badge.textContent = joint ? pct(same / joint) : "—";
  badge.title = fmt(same) + " matches among " + fmt(joint) + " joint errors";
  card.querySelector(".track i").style.width = (joint ? (100 * same) / joint : 0) + "%";
  const grid = card.querySelector(".matrix"),
    note = card.querySelector(".cellinfo");
  grid.innerHTML = "<span></span>" + shorts.map((s) => '<span class="rot">' + s + "</span>").join("");
  grid.onmouseleave = () => inspect(pinnedCell);
  const cells = [];
  let last;
  const labels = [];
  config.highlight = (k) => {
    if (last === k) return;
    if (last !== undefined) {
      cells[last].classList.remove("active");
      labels[Math.floor(last / 10)].classList.remove("axis-active");
      grid.children[(last % 10) + 1].classList.remove("axis-active");
    }
    last = k;
    cells[k].classList.add("active");
    const row = Math.floor(k / 10);
    labels[row].classList.add("axis-active");
    grid.children[(k % 10) + 1].classList.add("axis-active");
    const detail = note.querySelector("span");
    detail.innerHTML = "<b>" + cellLabel(k) + "</b> · " + (sums[row] ? pct(counts[k] / sums[row]) : "—");
    detail.append(document.createElement("br"), fmt(counts[k]) + " of " + fmt(sums[row]) + " pairs");
    const link = note.querySelector("a"),
      count = examples[k].size;
    link.hidden = !count;
    link.textContent = "View " + fmt(count) + (count === 1 ? " sample" : " samples") + " ↓";
    link.setAttribute("aria-label", config.title + ", " + cellLabel(k) + ", " + link.textContent);
  };
  counts.forEach((n, k) => {
    const row = Math.floor(k / 10),
      col = k % 10;
    if (!col) grid.insertAdjacentHTML("beforeend", "<span>" + shorts[row] + "</span>");
    if (!col) labels.push(grid.lastElementChild);
    const el = document.createElement("button"),
      v = sums[row] ? n / sums[row] : 0;
    el.style.backgroundColor = cellColor(palettes[a + b], v);
    el.style.color = v >= 0.43 ? "white" : "#080b14";
    if (row === col && sums[row]) el.textContent = Math.round(v * 100);
    el.setAttribute(
      "aria-label",
      title + " " + classes[row] + " to " + classes[col] + ", " + n + " of " + sums[row],
    );
    el.tabIndex = k === pinnedCell ? 0 : -1;
    el.setAttribute("aria-pressed", k === pinnedCell);
    el.onmouseenter = () => inspect(k);
    el.onclick = el.onfocus = () => {
      pinCell(k);
    };
    el.title = classes[row] + " × " + classes[col] + " · " + fmt(n) + " of " + fmt(sums[row]) + " pairs";
    el.onkeydown = (e) => {
      const step = { ArrowUp: -10, ArrowDown: 10, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step) {
        e.preventDefault();
        if ((step === -1 && col === 0) || (step === 1 && col === 9)) return;
        cells[k + step]?.focus();
      }
    };
    grid.append(el);
    cells.push(el);
  });
  config.pin = (prev, next) => {
    cells[prev].tabIndex = -1;
    cells[prev].setAttribute("aria-pressed", false);
    cells[next].tabIndex = 0;
    cells[next].setAttribute("aria-pressed", true);
  };
  config.highlight(selectedCell);
}
options($("focus"), methods, "All models");
$("metric").onchange = $("focus").onchange = computeBins;
function computeBins() {
  const focus = +$("focus").value,
    byConfidence = $("metric").value === "confidence";
  const selected = focus < 0 ? ids(methods.length) : [focus],
    pooled = new Map();
  for (const m of selected) {
    const groups = ids(13).map(() => ({ count: 0, ml: 0, hu: 0 }));
    for (let i = 0; i < N; i++) {
      const key = byConfidence ? Math.floor(Math.fround(confidence[m][i] * 10)) : total[i] - correct[m][i];
      const g = groups[key];
      g.count++;
      g.ml += correct[m][i];
      for (let j = 0; j < 3; j++) g.hu += +(humans[j][i] === truth[i]);
    }
    groups.forEach((g, key) => {
      if (g.count <= 30) return;
      const p = pooled.get(key) || { key, ml: 0, hu: 0, n: 0, observations: 0 };
      p.n++;
      p.ml += g.ml / g.count;
      p.hu += g.hu / (3 * g.count);
      p.observations += g.count;
      pooled.set(key, p);
    });
  }
  bins = [...pooled.values()].sort((a, b) => a.key - b.key);
  bins.forEach((p) => {
    p.ml /= p.n;
    p.hu /= p.n;
  });
  $("bin").max = bins.length - 1;
  $("bin").value = Math.max(
    0,
    bins.findIndex((p) => p.key >= (byConfidence ? 5 : 6)),
  );
  plot();
}
function plot() {
  const svg = $("chart"),
    idx = +$("bin").value,
    cur = bins[idx];
  const conf = $("metric").value === "confidence",
    small = svg.clientWidth < 530;
  const w = small ? 400 : 680,
    H = 300,
    x = (k) => 55 + ((w - 80) * (k - bins[0].key)) / (bins.at(-1).key - bins[0].key || 1),
    y = (v) => 255 - v * 230;
  svg.setAttribute("viewBox", "0 0 " + w + " " + H);
  let s = '<g font-size="13" fill="#52605b">';
  for (const v of [0, 0.25, 0.5, 0.75, 1])
    s +=
      '<path d="M49 ' +
      y(v) +
      " H" +
      (w - 17) +
      '" stroke="#d9e4e0"/><text text-anchor="end" x="43" y="' +
      (y(v) + 4) +
      '">' +
      v * 100 +
      "%</text>";
  s += '<path d="M' + x(cur.key) + ' 15V255" stroke="#7e9894" stroke-dasharray="4 4"/>';
  for (const p of bins)
    s +=
      '<text text-anchor="middle" x="' +
      x(p.key) +
      '" y="279">' +
      (conf ? (p.key / 10).toFixed(1) : p.key) +
      "</text>";
  const band = [
    ...bins.map((p) => x(p.key) + "," + y(p.ml)),
    ...bins
      .slice()
      .reverse()
      .map((p) => x(p.key) + "," + y(p.hu)),
  ];
  s += '<polygon points="' + band.join(" ") + '" fill="var(--joint)" opacity=".08"/>';
  for (const [field, color] of [
    ["ml", "var(--model)"],
    ["hu", "var(--human)"],
  ]) {
    s +=
      '<polyline fill="none" stroke="' +
      color +
      '" stroke-width="2.4" ' +
      (field === "hu" ? 'stroke-dasharray="7 4" ' : "") +
      'points="' +
      bins.map((p) => x(p.key) + "," + y(p[field])).join(" ") +
      '"/>';
    bins.forEach((p, i) => {
      s +=
        '<circle cx="' +
        x(p.key) +
        '" cy="' +
        y(p[field]) +
        '" r="' +
        (idx === i ? 6 : 3.7) +
        '" fill="' +
        color +
        '" stroke="white" stroke-width="1.4"/>';
    });
  }
  svg.innerHTML = s + "</g>";
  $("axis").textContent = conf ? "Model confidence (lower bin edge)" : "Number of other models correct";
  $("binlabel").textContent = conf
    ? cur.key === 10
      ? "Confidence = 1.0"
      : (cur.key / 10).toFixed(1) + " ≤ confidence < " + ((cur.key + 1) / 10).toFixed(1)
    : cur.key + " of 12 correct";
  $("ma").textContent = pct(cur.ml);
  $("ha").textContent = pct(cur.hu);
  $("sample").textContent =
    fmt(cur.observations) + " image–model pairs across " + cur.n + (cur.n === 1 ? " model" : " models");
  $("bin").setAttribute("aria-valuetext", $("binlabel").textContent);
  svg.onpointermove = svg.onclick = (e) => {
    const loc = ((e.clientX - svg.getBoundingClientRect().left) * w) / svg.clientWidth;
    const dist = bins.map((p) => Math.abs(x(p.key) - loc)),
      i = dist.indexOf(Math.min(...dist));
    if (i !== idx) {
      $("bin").value = i;
      plot();
    }
  };
}
$("bin").oninput = plot;
window.addEventListener("resize", () => {
  if (bins) plot();
});
options($("base"), methods);
options($("partner"), [...humanNames, ...methods]);
// Count the first slider step at which each decision switches to the partner.
let previousCurve;
function drawFrontier(m, alt, base, now) {
  if (previousCurve?.model !== models[m] || previousCurve.alt !== alt) {
    const changes = new Int32Array(101);
    for (let i = 0; i < N; i++) {
      const c = confidence[m][i];
      let step = Math.floor(c * 100);
      if (c > Math.fround(step / 100)) step++;
      changes[step] += Number(alt[i] === truth[i]) - correct[m][i];
    }
    let n = base;
    const values = Array.from(changes, (d) => (n += d));
    previousCurve = { model: models[m], alt, values };
  }
  const { values } = previousCurve;
  const lo = Math.floor(Math.min(...values) / 500) * 500,
    hi = Math.ceil(Math.max(...values) / 500) * 500;
  const x = (i) => 46 + i * 4.2,
    y = (n) => 146 - (120 * (n - lo)) / (hi - lo || 1);
  const step = Number($("threshold").value);
  const svg = $("frontier");
  let grid = "";
  for (let n = lo; n <= hi; n += 500) {
    grid += `<path d="M46 ${y(n)}H466" stroke="#d9e4e0"/><text x="38" text-anchor="end" y="${y(n) + 4}">${n / 100}%</text>`;
  }
  svg.innerHTML = `<g font-size="13" fill="#52605b">${grid}
    <path d="M46 ${y(base)}H466" fill="none" stroke="var(--model)" stroke-width="1.6" stroke-dasharray="5 4"/>
    <polygon points="${x(0)},${y(base)} ${values.map((v, i) => x(i) + "," + y(v)).join(" ")} ${x(100)},${y(base)}" fill="var(--joint)" opacity=".10"/>
    <polyline points="${values.map((v, i) => x(i) + "," + y(v)).join(" ")}" fill="none" stroke="var(--joint)" stroke-width="2.6"/>
    <path d="M${x(step)} 16V155" stroke="#7e9894" stroke-dasharray="3 3"/>
    <circle cx="${x(step)}" cy="${y(now)}" r="5.2" fill="var(--joint)" stroke="white" stroke-width="1.6"/>
    <text x="${x(step) + (step < 80 ? 10 : -10)}" text-anchor="${step < 80 ? "start" : "end"}" y="${y(now) - 10}" fill="var(--joint)" font-size="15" font-weight="600">${pct(now / N)}</text>
    </g>`;
  svg.setAttribute(
    "aria-label",
    "Collaboration accuracy, " + pct(now / N) + " at threshold " + (step / 100).toFixed(2),
  );
}
function moveThreshold(e) {
  const box = $("frontier").getBoundingClientRect();
  $("threshold").value = Math.round((((e.clientX - box.left) * 480) / box.width - 46) / 4.2);
  scoreTeam();
}
$("frontier").onpointerdown = (e) => {
  $("frontier").setPointerCapture(e.pointerId);
  moveThreshold(e);
};
$("frontier").onpointermove = (e) => {
  if ($("frontier").hasPointerCapture(e.pointerId)) moveThreshold(e);
};
function scoreTeam() {
  const m = +$("base").value;
  [...$("partner").options].forEach((o, i) => (o.disabled = i === 4 + m));
  if (+$("partner").value === 4 + m) $("partner").value = "0";
  const alt = [...humans, ...models][+$("partner").value];
  const t = Math.fround($("threshold").value / 100);
  let count = 0,
    fix = 0,
    spoil = 0,
    base = 0,
    other = 0,
    oracle = 0;
  for (let i = 0; i < N; i++) {
    const a = correct[m][i],
      b = +(alt[i] === truth[i]);
    base += a;
    other += b;
    oracle += a || b;
    if (confidence[m][i] <= t) {
      count++;
      fix += !a && b;
      spoil += a && !b;
    }
  }
  drawFrontier(m, alt, base, base + fix - spoil);
  $("value").textContent = t.toFixed(2);
  $("threshold").setAttribute("aria-valuetext", t.toFixed(2));
  $("handoffs").textContent = fmt(count);
  document
    .querySelectorAll(".meter i")
    .forEach(
      (el, i) => (el.style.width = (count ? (100 * [fix, spoil, count - fix - spoil][i]) / count : 0) + "%"),
    );
  $("counts").innerHTML =
    "<b>" +
    fmt(fix) +
    " corrected</b> · <em>" +
    fmt(spoil) +
    " new errors</em> · " +
    fmt(count - fix - spoil) +
    " unchanged";
  const gain = fix - spoil;
  const labels = ["Model alone", "Partner alone", "Collaboration", "Oracle upper bound"];
  const delta = (gain > 0 ? "+" : "") + ((100 * gain) / N).toFixed(2) + " pp";
  $("scores").innerHTML = [base, other, base + gain, oracle]
    .map(
      (v, i) => `<tr class="score${i === 2 ? " highlight" : ""}">
      <th scope="row">${labels[i]}${i === 2 ? " <small>(" + delta + ")</small>" : ""}</th>
      <td><strong>${pct(v / N)}</strong></td></tr>`,
    )
    .join("");
}
$("base").onchange = $("partner").onchange = $("threshold").oninput = scoreTeam;
function defaults() {
  $("base").value = methods.indexOf("CE");
  $("partner").value = 0;
  $("threshold").value = 60;
}
$("reset").onclick = () => {
  defaults();
  scoreTeam();
};
$("restore").onclick = () => {
  defaults();
  $("variant").value = "rand1";
  $("row").value = 2798;
  $("metric").value = "confidence";
  $("focus").value = -1;
  for (const f of figures) for (const sel of f.pair) sel.value = -1;
  if ($("filters").getAttribute("aria-expanded") === "true") $("filters").click();
  selectGroup(figures[1]);
  $("individual").open = false;
  pinCell(33);
  chooseVariant("rand1");
  $("cell-status").textContent = "Default experiment and selections restored.";
};
defaults();
chooseVariant("rand1");
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("bib").textContent);
    $("copy").textContent = "Copied";
  } catch {
    $("entries").open = true;
    window.getSelection().selectAllChildren($("bib"));
    $("copy").textContent = "Selected";
  }
  setTimeout(() => ($("copy").textContent = "Copy BibTeX"), 2000);
};

function clearMatches() {
  matching = [];
  $("subset").hidden = true;
  $("pager").hidden = false;
}
function changeMatch(d) {
  const i = matching.indexOf(+$("row").value - 1);
  $("row").value = 1 + matching[(i + d + matching.length) % matching.length];
  showRow();
}
$("back-match").onclick = () => changeMatch(-1);
$("next-match").onclick = () => changeMatch(1);
$("clear-match").onclick = clearMatches;
function showVotes(i) {
  const chart = $("votechart");
  const layers = [
    ["Human", humans.slice(0, 3), humanNames],
    ["Model", models, methods],
  ];
  const visible = ids(10).filter(
    (c) => c === truth[i] || layers.some(([, votes]) => votes.some((v) => v[i] === c)),
  );
  visible.sort((a, b) => (a === truth[i] ? -1 : b === truth[i] ? 1 : 0));
  const header = layers
    .map(([name, votes]) => `<span>${name} <small>n = ${votes.length}</small></span>`)
    .join("");
  chart.innerHTML = `<div class="ballots"><span>Class</span>${header}</div>`;
  for (const c of visible) {
    const line = document.createElement("div");
    line.className = "ballots" + (c === truth[i] ? " reference" : "");
    line.innerHTML = `<span>${classes[c]}${c === truth[i] ? " <small>Reference</small>" : ""}</span>`;
    for (const [name, votes, names] of layers) {
      const group = document.createElement("div");
      group.className = name.toLowerCase();
      const who = [];
      votes.forEach((v, j) => {
        if (v[i] !== c) return;
        const mark = document.createElement("i");
        mark.title = names[j] + (name === "Model" ? " · " + pct(confidence[j][i]) : "");
        group.append(mark);
        who.push(names[j]);
      });
      group.insertAdjacentHTML("beforeend", "<span>" + who.length + "</span>");
      group.setAttribute("aria-label", name + " votes for " + classes[c] + ": " + who.length);
      group.title = who.join(", ");
      line.append(group);
    }
    chart.append(line);
  }
}
function showRow() {
  const input = $("row");
  input.value = Math.min(N, Math.max(1, Math.floor(+input.value || 1)));
  const i = input.value - 1;
  const pos = matching.indexOf(i);
  if (pos === -1) clearMatches();
  else {
    $("subset").hidden = false;
    $("pager").hidden = true;
    $("match-number").textContent = fmt(pos + 1) + " / " + fmt(matching.length);
    $("next-match").disabled = $("back-match").disabled = matching.length < 2;
  }
  showVotes(i);
  $("prev").disabled = i === 0;
  $("next").disabled = i === N - 1;
  $("ref").textContent =
    (pos === -1 ? "" : "Row " + fmt(i + 1) + " · ") + "CIFAR-10 training index " + indices[i];
  function vote(label, pred, conf) {
    const score = conf === undefined ? "" : "<td>" + pct(conf) + "</td>";
    return `<tr><th scope="row">${label}</th><td><b>${classes[pred]}</b></td>${score}</tr>`;
  }
  $("human-count").textContent = humans.slice(0, 3).filter((v) => v[i] === truth[i]).length + " / 3";
  $("model-count").textContent = total[i] + " / " + methods.length;
  $("humanvotes").innerHTML = humans.map((p, m) => vote(humanNames[m], p[i])).join("");
  $("modelvotes").innerHTML = models.map((p, m) => vote(methods[m], p[i], confidence[m][i])).join("");
}
$("row").onchange = showRow;
$("row").onkeydown = (e) => {
  if (e.key === "Enter") showRow();
};
$("prev").onclick = () => {
  $("row").stepDown();
  showRow();
};
$("next").onclick = () => {
  $("row").stepUp();
  showRow();
};
