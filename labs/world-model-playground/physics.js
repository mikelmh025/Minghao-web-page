// Fixed-time 2D dynamics shared by the browser and the tests.
(function (root, factory) {
  const physics = factory();
  if (typeof module === "object" && module.exports) module.exports = physics;
  else root.Playground = physics;
})(globalThis, () => {
  "use strict";

  const W = 740, H = 360, BALL = 11, RAIL = 8, FPS = 60, LAST = 180;
  const STEPS = 8, EPS = 1e-8, THRESHOLD = 2;
  const scenes = {
    strike: {
      title: "Glancing strike",
      start: [64, 78, 221, 78], gravity: 0,
      origin: [367, 186], angle: -49, half: 72, shift: [171, -31]
    },
    arc: {
      title: "Gravity arc",
      start: [57, 295, 206, -205], gravity: 218,
      origin: [392, 280], angle: -16, half: 92, shift: [8, -90]
    },
    bank: {
      title: "Bank shot",
      start: [78, 278, 258, -245], gravity: 0,
      origin: [528, 177], angle: -69, half: 65, shift: [-96, -10]
    }
  };
  const modes = ["frozen", "tilt", "exact"];

  // Keep launch and cushions clear even with the +5 degree angle estimate.
  function limits(scene) {
    const [x, y] = scene.origin;
    const rad = scene.angle * Math.PI / 180;
    const margin = RAIL + 2 * BALL + 2;
    const mx = Math.ceil(scene.half * Math.abs(Math.cos(rad + Math.PI / 36))) + margin;
    const my = Math.ceil(scene.half * Math.abs(Math.sin(rad))) + margin;
    return { minX: scene.start[0] + mx - x, maxX: W - mx - x, minY: my - y, maxY: H - my - y };
  }

  function preset(scene) {
    return {version: 1, scene, mode: "frozen", removed: false,
      dx: scenes[scene].shift[0], dy: scenes[scene].shift[1], frame: 166};
  }

  function validate(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj) || obj.version !== 1 ||
        typeof obj.scene !== "string" || !Object.hasOwn(scenes, obj.scene) ||
        !modes.includes(obj.mode) || typeof obj.removed !== "boolean") {
      throw new Error("Choose a World Model Playground v1 JSON file.");
    }
    const {version, scene, mode, removed, dx, dy, frame} = obj;
    const {minX, maxX, minY, maxY} = limits(scenes[scene]);
    if (![dx, dy, frame].every(Number.isInteger) || dx < minX || dx > maxX ||
        dy < minY || dy > maxY || frame < 0 || frame > LAST) {
      throw new Error("The barrier or frame is outside the scene.");
    }
    return {version, scene, mode, removed, dx, dy, frame};
  }

  function rail(scene, dx = 0, dy = 0, bias = 0) {
    const angle = scene.angle + bias;
    const rad = angle * Math.PI / 180;
    const x = scene.origin[0] + dx, y = scene.origin[1] + dy;
    const tx = Math.cos(rad), ty = Math.sin(rad);
    return { x, y, tx, ty, half: scene.half, angle };
  }

  // Sweep the center against the walls and a capsule expanded by the ball radius.
  // Hits are resolved at time of impact, preserving any remaining substep.
  function drift(ball, obstacle, remaining) {
    for (let pass = 0; pass < 8 && remaining > 0; pass++) {
      const {x, y, vx, vy} = ball;
      let time = remaining, nx = 0, ny = 0;
      function hit(t, a, b) {
        if (t >= -EPS && t <= time && vx * a + vy * b < -EPS) {
          time = Math.max(0, t);
          nx = a;
          ny = b;
        }
      }
      if (vx < 0) hit((BALL - x) / vx, 1, 0);
      if (vx > 0) hit((W - BALL - x) / vx, -1, 0);
      if (vy < 0) hit((BALL - y) / vy, 0, 1);
      if (vy > 0) hit((H - BALL - y) / vy, 0, -1);
      if (obstacle) {
        const {tx, ty, half} = obstacle;
        const rx = x - obstacle.x, ry = y - obstacle.y;
        const d = rx * -ty + ry * tx, vn = vx * -ty + vy * tx;
        const r = BALL + RAIL;
        for (const sign of [-1, 1]) {
          // Two flat sides, clipped to the central segment.
          if (vn * sign < -EPS) {
            const t = (r * sign - d) / vn;
            const along = (rx + t * vx) * tx + (ry + t * vy) * ty;
            if (Math.abs(along) <= half) hit(t, -ty * sign, tx * sign);
          }
          // Rounded end caps, each restricted to its outward hemisphere.
          const a = rx - sign * tx * half, b = ry - sign * ty * half;
          const speed2 = vx * vx + vy * vy, dot = vx * a + vy * b;
          const disc = dot * dot - speed2 * (a * a + b * b - r * r);
          if (dot < 0 && disc > 0) {
            const t = (-dot - Math.sqrt(disc)) / speed2;
            const ex = a + t * vx, ey = b + t * vy;
            if ((ex * tx + ey * ty) * sign >= 0) hit(t, ex / r, ey / r);
          }
        }
      }
      ball.x += vx * time;
      ball.y += vy * time;
      if (!nx && !ny) return;
      const projection = vx * nx + vy * ny;
      ball.vx -= 2 * projection * nx;
      ball.vy -= 2 * projection * ny;
      remaining -= time;
    }
  }

  function simulate(scene, obstacle) {
    const [x, y, vx, vy] = scene.start;
    const ball = {x, y, vx, vy};
    const frames = [{...ball}], step = 1 / (FPS * STEPS);
    for (let i = 1; i <= LAST; i++) {
      for (let j = 0; j < STEPS; j++) {
        ball.vy += scene.gravity * step / 2;
        drift(ball, obstacle, step);
        ball.vy += scene.gravity * step / 2;
      }
      frames.push({...ball});
    }
    return frames;
  }

  function run(parameters) {
    const p = validate(parameters), scene = scenes[p.scene];
    const moved = p.removed ? null : rail(scene, p.dx, p.dy);
    const assumed = p.mode === "frozen" ? rail(scene)
      : p.mode === "tilt" && moved ? rail(scene, p.dx, p.dy, 5) : moved;
    const actual = simulate(scene, moved);
    const forecast = simulate(scene, assumed);
    const gap = actual.map((a, i) => Math.hypot(a.x - forecast[i].x, a.y - forecast[i].y));
    const first = gap.findIndex(v => v >= THRESHOLD);
    const peak = gap.indexOf(Math.max(...gap));
    return {actual, forecast, moved, assumed, gap, first, peak};
  }

  return {W, H, BALL, RAIL, FPS, LAST, THRESHOLD, scenes, modes,
    limits, preset, validate, rail, simulate, run};
});
