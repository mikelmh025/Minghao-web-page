(() => {
  "use strict";
  const {FPS, LAST, THRESHOLD, scenes, limits, preset, validate, run} = window.Playground;
  const $ = id => document.getElementById(id);
  const buttons = [...document.querySelectorAll("[data-scene]")];
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const pos = p => p.x.toFixed(3) + " " + p.y.toFixed(3);
  const prompts = {
    strike: "Begin with the moved barrier and the frozen forecast. Move the barrier up by another 4 px. A near miss at its rounded tip can change the rest of the path.",
    arc: "The launch and gravity stay fixed. Slide the barrier vertically and look for a position that sends the ball back across its starting point.",
    bank: "The ball banks off the upper edge before reaching the barrier. Can you move the barrier into its path before the bank?"
  };
  const explanations = {
    frozen: "The forecast replays the original world, even if you move or remove the barrier.",
    tilt: "The forecast tracks the edit but rotates the barrier 5° clockwise. Removing it removes the tilt error too.",
    exact: "Both paths use the same geometry and physics. A zero gap is the expected control result."
  };
  let state = preset("strike");
  let result, tick = null, drag = null, timer;
  let lastMove = [state.dx, state.dy];

  function message(text) {
    $("message").textContent = text;
    $("message").hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { $("message").hidden = true; }, 5000);
  }

  function setSlider(el, value) {
    el.value = value;
    const fraction = (value - Number(el.min)) / (Number(el.max) - Number(el.min));
    el.style.setProperty("--fill", (fraction * 100) + "%");
  }

  function drawRail(id, rail) {
    const group = $(id);
    group.style.display = rail ? "" : "none";
    if (!rail) return;
    group.setAttribute("transform", "translate(" + rail.x + " " + rail.y + ") rotate(" + rail.angle + ")");
    for (const rect of group.querySelectorAll("rect")) {
      const width = 2 * (rail.half + Number(rect.getAttribute("rx")));
      rect.setAttribute("width", width);
      rect.setAttribute("x", -width / 2);
    }
  }

  function place(group, p) {
    group.setAttribute("transform", "translate(" + pos(p) + ")");
  }

  function amount(el, value, unit) {
    const label = document.createElement("small");
    label.textContent = unit;
    el.replaceChildren(String(value) + " ", label);
  }

  // Compare forecasts at the same barrier edit. Scrubbing only moves the cursors.
  const panels = ["frozen", "tilt"].map((mode, i) => {
    const panel = $("forecastPanel").content.firstElementChild.cloneNode(true);
    const name = i === 0 ? "Ignore the edit" : "5° tilt error";
    const select = panel.querySelector(".assumption");
    select.textContent = name;
    select.onclick = () => apply({mode});
    const jumpButton = panel.querySelector(".jump-onset");
    $("forecastPanel").before(panel);
    return {mode, name, panel, select, jumpButton};
  });

  function compareForecasts() {
    const edit = state.removed ? "Barrier removed" : "Shift (" + state.dx + ", " + state.dy + ") px";
    $("comparisonScene").textContent = scenes[state.scene].title + " · " + edit;
    const runs = panels.map(({mode}) => mode === state.mode ? result : run({...state, mode}));
    const scale = Math.max(1, ...runs.map(r => r.gap[r.peak]));
    panels.forEach(({mode, name, panel, select, jumpButton}, i) => {
      const {gap, first, peak} = runs[i];
      const line = gap.map((v, f) => (360 * f / LAST) + " " + (62 - 60 * v / scale)).join("L");
      panel.querySelector(".mini-line").setAttribute("d", "M" + line);
      panel.querySelector(".mini-fill").setAttribute("d", "M" + line + "V62H0Z");
      panel.querySelector(".peak-value").textContent = gap[peak].toFixed(1) + " px";
      select.setAttribute("aria-pressed", mode === state.mode);
      const marker = panel.querySelector(".onset");
      marker.hidden = jumpButton.disabled = first < 0;
      const time = first < 0 ? "None" : (first / FPS).toFixed(2) + " s";
      jumpButton.querySelector("strong").textContent = time;
      jumpButton.setAttribute("aria-label", name + (first < 0
        ? ", no divergence of at least " + THRESHOLD + " px"
        : ", jump to first divergence at " + time + ", frame " + first));
      if (first >= 0) marker.style.left = (100 * first / LAST) + "%";
      jumpButton.onclick = first < 0 ? null : () => apply({mode, frame: first});
    });
    const [a, b] = runs.map(r => r.first);
    const frames = Math.abs(b - a);
    let text;
    if (a < 0 && b < 0) text = "Neither forecast reaches " + THRESHOLD + " px of error in this run.";
    else if (a < 0 || b < 0) text = (a < 0 ? "Only the 5° forecast" : "Only the forecast that ignores the edit") +
      " reaches " + THRESHOLD + " px of error in this run.";
    else if (a === b) text = "Both forecasts reach " + THRESHOLD + " px of error on frame " + a + ".";
    else {
      const difference = document.createElement("strong");
      difference.textContent = (frames / FPS).toFixed(2) + " s " + (b > a ? "later" : "earlier");
      $("timing").replaceChildren("The 5° forecast reaches " + THRESHOLD + " px of error ",
        difference, " (" + frames + (frames === 1 ? " frame)." : " frames)."));
      return;
    }
    $("timing").textContent = text;
  }

  function drawFrame(frame) {
    state.frame = clamp(frame, 0, LAST);
    const f = state.frame;
    const {actual, forecast, gap} = result;
    setSlider($("time"), f);
    $("time").setAttribute("aria-valuetext", "Frame " + f + " of " + LAST);
    $("clock").textContent = (f / FPS).toFixed(2) + " s";
    $("stamp").textContent = "Frame " + String(f).padStart(3, "0") + " / " + LAST;
    $("actualTrail").setAttribute("d", "M" + actual.slice(0, f + 1).map(pos).join("L"));
    $("forecastTrail").setAttribute("d", "M" + forecast.slice(0, f + 1).map(pos).join("L"));
    place($("actualDot"), actual[f]);
    place($("forecastDot"), forecast[f]);
    amount($("current"), gap[f].toFixed(1), "px");
    $("compare").style.setProperty("--playhead", (100 * f / LAST) + "%");
    $("cursor").setAttribute("d", "M" + (f / LAST * 400) + " 0V54");
    $("back").disabled = f === 0;
    $("next").disabled = f === LAST;
  }

  function drawSummary() {
    const {gap, first, peak} = result;
    const maximum = gap[peak];
    const points = gap.map((value, i) => [i * 400 / LAST, 52 - 49 * value / (maximum || 1)].join(" "));
    const line = "M" + points.join("L");
    $("line").setAttribute("d", line);
    $("shade").setAttribute("d", line + "V54H0Z");
    $("first").disabled = first < 0;
    $("peak").disabled = maximum === 0;
    $("splitMark").hidden = first < 0;
    if (first < 0) {
      $("split").textContent = "None";
      $("first").title = "The centers stay within 2 px";
    } else {
      const frameLabel = document.createElement("small");
      frameLabel.textContent = "Frame";
      $("split").replaceChildren(frameLabel, " " + first);
      $("first").title = "Go to frame " + first + " (" + (first / FPS).toFixed(2) + " s)";
      const fraction = first / LAST;
      $("splitMark").title = $("first").title;
      $("splitMark").setAttribute("aria-label", "Jump to first divergence at frame " + first);
      $("splitMark").style.left = "calc(" + (fraction * 100) + "% + " + (8 - fraction * 16) + "px)";
    }
    amount($("max"), maximum.toFixed(1), "px");
    $("peak").title = maximum ? "Go to peak error at frame " + peak : "The paths coincide";
    let finding;
    if (first >= 0) {
      finding = "The centers first separate by at least 2 px at " + (first / FPS).toFixed(2) +
        " s. The widest gap occurs at frame " + peak + ".";
    } else if (maximum > 0) {
      finding = "The paths differ, but their separation stays below 2 px throughout the replay.";
    } else if (state.mode === "exact") {
      finding = "Both paths use identical geometry. Try ignoring the edit to see why it matters.";
    } else if (state.mode === "frozen" && !state.removed && state.dx === 0 && state.dy === 0) {
      finding = "The original position matches the forecast. Drag the barrier to test a different world.";
    } else if (state.removed && state.mode === "tilt") {
      finding = "There is no barrier in either path, so its angle cannot affect the forecast.";
    } else {
      finding = "The paths coincide for all three seconds. Different geometries can produce identical motion.";
    }
    $("finding").textContent = finding;
    $("graph").setAttribute("aria-label", "Error over time. " + finding + " Peak error " + maximum.toFixed(1) + " pixels.");
  }

  function update() {
    result = run(state);
    const s = scenes[state.scene], range = limits(s);
    const {moved, assumed} = result;
    const showGhost = assumed && (!moved || moved.x !== assumed.x ||
      moved.y !== assumed.y || moved.angle !== assumed.angle);
    drawRail("barrier", moved);
    drawRail("assumed", showGhost ? assumed : null);
    $("assumedLabel").hidden = !showGhost;
    $("instruction").style.visibility = state.removed ? "hidden" : "";
    place($("launch"), result.actual[0]);
    for (const button of buttons) {
      button.setAttribute("aria-pressed", button.dataset.scene === state.scene);
    }
    const original = state.dx === 0 && state.dy === 0;
    const selected = state.removed ? "removed" : original ? "original" : "moved";
    for (const id of ["original", "moved", "removed"]) {
      $(id).setAttribute("aria-pressed", selected === id);
    }
    if (!original) lastMove = [state.dx, state.dy];
    for (const axis of ["X", "Y"]) {
      const id = "d" + axis.toLowerCase();
      $(id).min = range["min" + axis];
      $(id).max = range["max" + axis];
      $(id).disabled = state.removed;
      setSlider($(id), state[id]);
      const label = (state[id] > 0 ? "+" : "") + state[id] + " px";
      $(id + "Value").textContent = state.removed ? "—" : label;
      $(id).setAttribute("aria-valuetext", label);
    }
    $("model").value = state.mode;
    $("hint").textContent = explanations[state.mode];
    $("challenge").textContent = prompts[state.scene];
    $("launchLabel").textContent = "Launch " + Math.hypot(s.start[2], s.start[3]).toFixed(0) + " px/s";
    $("gravity").textContent = "g = " + s.gravity + " px/s²";
    drawSummary();
    compareForecasts();
    drawFrame(state.frame);
  }

  function setPlaying(on) {
    $("playPath").setAttribute("d", on ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3L21 12 6 21Z");
    $("play").setAttribute("aria-label", on ? "Pause" : "Play");
  }

  function pause() {
    if (tick !== null) cancelAnimationFrame(tick);
    tick = null;
    setPlaying(false);
  }

  function play() {
    if (tick !== null) return;
    if (state.frame === LAST) drawFrame(0);
    const start = performance.now(), from = state.frame;
    function advance(now) {
      const i = Math.max(from, from + Math.floor((now - start) * FPS / 1000));
      if (state.frame !== i) drawFrame(i);
      if (state.frame === LAST) pause();
      else tick = requestAnimationFrame(advance);
    }
    tick = requestAnimationFrame(advance);
    setPlaying(true);
  }

  function jump(frame) {
    pause();
    drawFrame(frame);
  }

  function apply(changes) {
    pause();
    Object.assign(state, changes);
    update();
  }

  function restore(params) {
    pause();
    state = params;
    lastMove = scenes[state.scene].shift;
    update();
  }

  for (const b of buttons) b.addEventListener("click", () => {
    if (b.dataset.scene !== state.scene) restore({...preset(b.dataset.scene), mode: state.mode});
  });
  $("similar").onclick = () => {
    const example = {...preset("strike"), dx: 85, dy: -37};
    restore({...example, frame: run(example).first});
  };
  $("restore").onclick = () => restore(preset("strike"));
  $("reset").onclick = () => restore(preset(state.scene));
  $("original").onclick = () => apply({dx: 0, dy: 0, removed: false});
  $("moved").onclick = () => apply({dx: lastMove[0], dy: lastMove[1], removed: false});
  $("removed").onclick = () => apply({removed: true});
  $("model").onchange = e => apply({mode: e.target.value});
  for (const id of ["dx", "dy"]) $(id).oninput = e => apply({[id]: Number(e.target.value), removed: false});
  $("time").oninput = e => jump(Number(e.target.value));
  $("play").onclick = () => tick === null ? play() : pause();
  $("back").onclick = () => jump(state.frame - 1);
  $("next").onclick = () => jump(state.frame + 1);
  $("restart").onclick = () => { jump(0); play(); };
  $("splitMark").onclick = $("first").onclick = () => jump(result.first);
  $("peak").onclick = () => jump(result.peak);
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  document.addEventListener("keydown", event => {
    if (event.code !== "Space" || event.target !== document.body || event.repeat) return;
    event.preventDefault();
    $("play").click();
  });

  // Use the enclosing SVG's local coordinates so grabbing either end also works.
  function localPoint(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform($("field").getScreenCTM().inverse());
  }
  const barrier = $("barrier");
  barrier.onpointerdown = e => {
    if (drag || e.button !== 0) return;
    pause();
    const p = localPoint(e);
    drag = {pointer: e.pointerId, x: p.x - state.dx, y: p.y - state.dy};
    barrier.setPointerCapture(e.pointerId);
    barrier.classList.add("drag");
  };
  barrier.onpointermove = e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const p = localPoint(e), range = limits(scenes[state.scene]);
    const dx = clamp(Math.round(p.x - drag.x), range.minX, range.maxX);
    const dy = clamp(Math.round(p.y - drag.y), range.minY, range.maxY);
    if (dx !== state.dx || dy !== state.dy) apply({dx, dy});
  };
  barrier.onlostpointercapture = barrier.onpointercancel = barrier.onpointerup = e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    barrier.classList.remove("drag");
    drag = null;
  };

  $("save").onclick = () => {
    pause();
    const file = new Blob([JSON.stringify(validate(state), null, 2) + "\n"], {type:"application/json"});
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = "world-model-" + state.scene + "-" + state.frame + ".json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  $("load").onclick = () => { pause(); $("file").click(); };
  $("file").onchange = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 16384) throw new Error("Run files must be 16 KB or smaller.");
      const params = validate(JSON.parse(await file.text()));
      restore(params);
      message("Loaded " + scenes[params.scene].title + " at frame " + params.frame + ".");
    } catch (error) {
      message(error instanceof SyntaxError ? "Invalid JSON. Choose a saved run." : error.message);
    }
  };
  update();
})();
