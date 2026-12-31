// ─────────────────────────────────────────────────────────────────────────────
// AETHERBORN · Living Atmosphere Engine (Canvas 2D, Zero External Video Bloat)
// Aligned 1:1 to assets/img/hero_elida.jpg (1344x756, object-fit: cover, center 42%)
// Renders: branching lightning, 11 temple sanctuary glows, 5 cascading waterfalls,
// drifting chasm mist, and falling stone debris + dust from the broken bridge.
// ─────────────────────────────────────────────────────────────────────────────

(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const IMG_W = 1344;
  const IMG_H = 756;
  const POS_X = 0.50;
  const POS_Y = 0.42;

  // Map normalized image coords (0..1, 0..1) -> exact canvas pixels under object-fit: cover
  function computeCover(cw, ch) {
    const scale = Math.max(cw / IMG_W, ch / IMG_H);
    const dw = IMG_W * scale;
    const dh = IMG_H * scale;
    const ox = (cw - dw) * POS_X;
    const oy = (ch - dh) * POS_Y;
    return { dw, dh, ox, oy, scale };
  }

  // ── Exact sanctuary / brazier coordinates painted in hero_elida.jpg ──
  const TEMPLE_GLOWS = [
    { x: 0.112, y: 0.252, r: 0.052, col: '56,225,255',  amp: 0.34, spd: 2.3, ph: 0.4 }, // Poseidon cyan temple
    { x: 0.175, y: 0.282, r: 0.022, col: '82,235,255',  amp: 0.48, spd: 6.1, ph: 1.2 }, // Blue brazier
    { x: 0.080, y: 0.468, r: 0.024, col: '58,210,255',  amp: 0.28, spd: 2.9, ph: 2.1 }, // Small left cyan shrine
    { x: 0.434, y: 0.320, r: 0.036, col: '95,165,255',  amp: 0.30, spd: 2.1, ph: 3.4 }, // Upper-left blue temple
    { x: 0.585, y: 0.228, r: 0.048, col: '255,212,118', amp: 0.36, spd: 1.9, ph: 0.9 }, // Summit Olympus gold temple
    { x: 0.692, y: 0.222, r: 0.022, col: '120,185,255', amp: 0.25, spd: 2.7, ph: 4.1 }, // Far-right summit blue shrine
    { x: 0.628, y: 0.334, r: 0.040, col: '255,86,62',   amp: 0.42, spd: 4.3, ph: 1.7 }, // Ares/Hades crimson temple
    { x: 0.594, y: 0.346, r: 0.019, col: '255,148,70',  amp: 0.55, spd: 7.4, ph: 2.8 }, // Crimson brazier
    { x: 0.902, y: 0.255, r: 0.046, col: '255,186,82',  amp: 0.36, spd: 3.4, ph: 0.2 }, // Upper-right amber temple
    { x: 0.262, y: 0.562, r: 0.042, col: '255,182,78',  amp: 0.38, spd: 3.9, ph: 2.5 }, // Mid-left amber temple
    { x: 0.118, y: 0.720, r: 0.046, col: '255,196,92',  amp: 0.34, spd: 3.1, ph: 5.0 }, // Lower-left warm temple
    { x: 0.732, y: 0.655, r: 0.046, col: '72,240,148',  amp: 0.34, spd: 2.4, ph: 1.1 }, // Demeter emerald temple
    { x: 0.892, y: 0.725, r: 0.046, col: '198,132,255', amp: 0.32, spd: 2.6, ph: 3.8 }, // Amethyst temple
  ];

  // ── Exact waterfall streams painted in hero_elida.jpg ──
  const WATERFALLS = [
    { x0: 0.162, y0: 0.335, x1: 0.178, y1: 0.495, w: 0.012, n: 10, mist: 0.042 },
    { x0: 0.236, y0: 0.602, x1: 0.262, y1: 0.785, w: 0.026, n: 18, mist: 0.072 }, // Hero mid-left big fall
    { x0: 0.236, y0: 0.862, x1: 0.266, y1: 1.005, w: 0.022, n: 12, mist: 0.060 }, // Lower-left foreground fall
    { x0: 0.858, y0: 0.425, x1: 0.836, y1: 0.610, w: 0.018, n: 14, mist: 0.056 }, // Right tall aqueduct fall
    { x0: 0.706, y0: 0.708, x1: 0.674, y1: 0.825, w: 0.016, n: 10, mist: 0.048 }, // Lower-right green fall
  ];

  // ── Exact lightning origins (matching painted thundercloud breaks) ──
  const BOLT_SLOTS = [
    { sx: 0.264, sy: 0.095, ex: 0.282, ey: 0.345, core: '#fffbe6', glow: '245,198,104', cloudR: 0.16 }, // Gold left storm
    { sx: 0.382, sy: 0.085, ex: 0.478, ey: 0.265, core: '#eef9ff', glow: '96,192,255',  cloudR: 0.14 }, // Blue center bolt
    { sx: 0.816, sy: 0.082, ex: 0.760, ey: 0.295, core: '#f0faff', glow: '115,204,255', cloudR: 0.15 }, // Blue right bolt
  ];

  // ── Broken bridge edges for falling stone debris ──
  const DEBRIS_ORIGINS = [
    { x: 0.468, y: 0.796, vxDir: +1, weight: 0.44 }, // Left broken bridge lip
    { x: 0.556, y: 0.788, vxDir: -1, weight: 0.44 }, // Right broken bridge lip
    { x: 0.278, y: 0.352, vxDir: +1, weight: 0.06 }, // Far viaduct flake
    { x: 0.715, y: 0.365, vxDir: -1, weight: 0.06 }, // Right viaduct flake
  ];

  // Build recursive jagged lightning polyline
  function generateBoltPath(x0, y0, x1, y1, jitter, depth) {
    let pts = [{ x: x0, y: y0 }, { x: x1, y: y1 }];
    for (let d = 0; d < depth; d++) {
      const next = [pts[0]];
      const j = jitter * Math.pow(0.55, d);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const mx = (a.x + b.x) * 0.5 + (Math.random() - 0.5) * j;
        const my = (a.y + b.y) * 0.5 + (Math.random() - 0.5) * j * 0.45;
        next.push({ x: mx, y: my }, b);
      }
      pts = next;
    }
    return pts;
  }

  function createBolt(slot) {
    const main = generateBoltPath(
      slot.sx + (Math.random() - 0.5) * 0.03,
      slot.sy,
      slot.ex + (Math.random() - 0.5) * 0.05,
      slot.ey + (Math.random() - 0.5) * 0.03,
      0.065, 4
    );
    const branches = [];
    for (let i = 0; i < 3; i++) {
      const pick = 2 + Math.floor(Math.random() * (main.length - 5));
      const p = main[pick];
      const bx = p.x + (Math.random() - 0.5) * 0.11;
      const by = p.y + 0.05 + Math.random() * 0.08;
      branches.push(generateBoltPath(p.x, p.y, bx, by, 0.035, 3));
    }
    return { slot, main, branches, age: 0, life: 0.46 + Math.random() * 0.24 };
  }

  // Shared ambient world state so Gate & Hero feel seamlessly alive
  const mists = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random(),
    y: 0.52 + Math.random() * 0.45,
    rx: 0.11 + Math.random() * 0.14,
    ry: 0.05 + Math.random() * 0.06,
    vx: (0.004 + Math.random() * 0.008) * (i % 2 === 0 ? 1 : -1),
    alpha: 0.055 + Math.random() * 0.075,
    ph: Math.random() * Math.PI * 2,
  }));

  const fallDrops = [];
  WATERFALLS.forEach((wf, wi) => {
    for (let i = 0; i < wf.n; i++) {
      fallDrops.push({
        wi,
        u: Math.random(),
        lat: (Math.random() - 0.5) * wf.w,
        spd: 0.48 + Math.random() * 0.52,
        len: 0.045 + Math.random() * 0.055,
        alpha: 0.16 + Math.random() * 0.26,
      });
    }
  });

  const sprayPuffs = [];
  WATERFALLS.forEach((wf, wi) => {
    for (let i = 0; i < 6; i++) {
      sprayPuffs.push({
        wi,
        u: Math.random(),
        lat: (Math.random() - 0.5) * wf.mist * 1.1,
        r: wf.mist * (0.45 + Math.random() * 0.55),
        rise: 0.025 + Math.random() * 0.035,
        ph: Math.random() * Math.PI * 2,
      });
    }
  });

  const bolts = [];
  let nextBoltIn = 1.1; // First dramatic lightning flash shortly after open!
  const debris = [];
  const dust = [];
  let nextDebrisIn = 1.9;

  function spawnDebrisCluster() {
    let r = Math.random();
    let origin = DEBRIS_ORIGINS[0];
    for (const o of DEBRIS_ORIGINS) {
      if (r <= o.weight) { origin = o; break; }
      r -= o.weight;
    }
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      debris.push({
        x: origin.x + (Math.random() - 0.5) * 0.018,
        y: origin.y + (Math.random() - 0.5) * 0.010,
        vx: origin.vxDir * (0.004 + Math.random() * 0.014) + (Math.random() - 0.5) * 0.006,
        vy: 0.006 + Math.random() * 0.016,
        sz: 0.0022 + Math.random() * 0.0034,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6.5,
        age: 0,
        life: 2.2 + Math.random() * 1.1,
        dustTimer: 0,
        shade: 118 + Math.floor(Math.random() * 52),
      });
    }
    // Small initial crumbling dust puff right at the broken stone lip
    for (let i = 0; i < 3; i++) {
      dust.push({
        x: origin.x + (Math.random() - 0.5) * 0.018,
        y: origin.y + Math.random() * 0.008,
        vx: (Math.random() - 0.5) * 0.008,
        vy: 0.010 + Math.random() * 0.014,
        r: 0.012 + Math.random() * 0.014,
        age: 0,
        life: 1.4 + Math.random() * 0.8,
        alpha: 0.24,
      });
    }
  }

  function stepWorld(dt) {
    // Thunderstorms
    nextBoltIn -= dt;
    if (nextBoltIn <= 0) {
      const slot = BOLT_SLOTS[Math.floor(Math.random() * BOLT_SLOTS.length)];
      bolts.push(createBolt(slot));
      // Occasional dramatic paired distant flash
      if (Math.random() < 0.35) {
        const other = BOLT_SLOTS[(BOLT_SLOTS.indexOf(slot) + 1) % BOLT_SLOTS.length];
        setTimeout(() => bolts.push(createBolt(other)), 110 + Math.random() * 160);
      }
      nextBoltIn = 2.4 + Math.random() * 3.8;
    }
    for (let i = bolts.length - 1; i >= 0; i--) {
      bolts[i].age += dt;
      if (bolts[i].age >= bolts[i].life) bolts.splice(i, 1);
    }

    // Chasm mist drift
    for (const m of mists) {
      m.x += m.vx * dt;
      if (m.x > 1.22) m.x = -0.22;
      if (m.x < -0.22) m.x = 1.22;
    }

    // Waterfall cascading ribbons
    for (const d of fallDrops) {
      d.u += d.spd * dt;
      if (d.u > 1.0) d.u -= 1.0;
    }
    for (const p of sprayPuffs) {
      p.u += p.rise * 9.0 * dt;
      if (p.u > 1.0) p.u -= 1.0;
    }

    // Falling broken-bridge stone debris
    nextDebrisIn -= dt;
    if (nextDebrisIn <= 0) {
      spawnDebrisCluster();
      nextDebrisIn = 2.2 + Math.random() * 3.2;
    }
    for (let i = debris.length - 1; i >= 0; i--) {
      const b = debris[i];
      b.age += dt;
      b.vy += 0.095 * dt; // Gravity in normalized height space
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vrot * dt;
      b.dustTimer -= dt;
      if (b.dustTimer <= 0 && b.age < 1.5 && dust.length < 38) {
        dust.push({
          x: b.x, y: b.y,
          vx: (Math.random() - 0.5) * 0.005,
          vy: -0.002 + Math.random() * 0.005,
          r: 0.007 + Math.random() * 0.009,
          age: 0, life: 0.9 + Math.random() * 0.5, alpha: 0.14,
        });
        b.dustTimer = 0.12 + Math.random() * 0.10;
      }
      if (b.age >= b.life || b.y > 1.03) debris.splice(i, 1);
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += 0.011 * dt;
      if (p.age >= p.life) dust.splice(i, 1);
    }
  }

  function boltIntensity(b) {
    const p = b.age / b.life;
    // Realistic double-strike thunder curve (sharp peak -> brief dip -> re-strike -> soft fade)
    if (p < 0.10) return p / 0.10;
    if (p < 0.22) return 0.35 + 0.65 * (1 - (p - 0.10) / 0.12);
    if (p < 0.34) return 0.35 + 0.55 * ((p - 0.22) / 0.12);
    return Math.max(0, 0.9 * Math.pow(1 - (p - 0.34) / 0.66, 2.2));
  }

  function drawScene(ctx, cw, ch, sec) {
    const { dw, dh, ox, oy } = computeCover(cw, ch);
    const sx = (nx) => ox + nx * dw;
    const sy = (ny) => oy + ny * dh;
    const sr = (nr) => nr * dw;

    ctx.clearRect(0, 0, cw, ch);

    // 1) Subtle drifting chasm mist clouds
    ctx.save();
    for (const m of mists) {
      const cx = sx(m.x);
      const cy = sy(m.y + Math.sin(sec * 0.25 + m.ph) * 0.012);
      const rx = sr(m.rx);
      const ry = m.ry * dh;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      g.addColorStop(0, `rgba(148, 178, 206, ${m.alpha})`);
      g.addColorStop(0.55, `rgba(92, 118, 146, ${m.alpha * 0.42})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / Math.max(1, rx));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 2) Flowing shimmering waterfalls + bottom mist plumes
    ctx.save();
    ctx.lineCap = 'round';
    for (const d of fallDrops) {
      const wf = WATERFALLS[d.wi];
      const u0 = d.u;
      const u1 = Math.min(1.0, d.u + d.len);
      const x0 = sx(wf.x0 + (wf.x1 - wf.x0) * u0 + d.lat);
      const y0 = sy(wf.y0 + (wf.y1 - wf.y0) * u0);
      const x1 = sx(wf.x0 + (wf.x1 - wf.x0) * u1 + d.lat * 1.15);
      const y1 = sy(wf.y0 + (wf.y1 - wf.y0) * u1);
      const fade = Math.sin(u0 * Math.PI);
      ctx.strokeStyle = `rgba(210, 236, 255, ${d.alpha * fade})`;
      ctx.lineWidth = Math.max(1.1, dw * 0.0018);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    for (const p of sprayPuffs) {
      const wf = WATERFALLS[p.wi];
      const px = sx(wf.x1 + p.lat * (0.4 + p.u * 0.9));
      const py = sy(wf.y1 - p.u * 0.048);
      const rad = sr(p.r * (0.7 + p.u * 0.75));
      const a = Math.sin(p.u * Math.PI) * 0.14;
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, `rgba(212, 234, 250, ${a})`);
      g.addColorStop(1, 'rgba(212, 234, 250, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3) Living flickering sanctuary & brazier glows (all 10+ painted temples!)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const t of TEMPLE_GLOWS) {
      const flicker =
        0.72 +
        0.18 * Math.sin(sec * t.spd + t.ph) +
        0.10 * Math.sin(sec * t.spd * 2.37 + t.ph * 1.9);
      const cx = sx(t.x);
      const cy = sy(t.y);
      const rad = sr(t.r * (0.94 + 0.10 * flicker));
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const a = t.amp * flicker;
      g.addColorStop(0, `rgba(${t.col}, ${a})`);
      g.addColorStop(0.42, `rgba(${t.col}, ${a * 0.40})`);
      g.addColorStop(1, `rgba(${t.col}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4) Live branching lightning & cloud illumination
    for (const b of bolts) {
      const inten = boltIntensity(b);
      if (inten <= 0.01) continue;

      // Wide atmospheric thundercloud bloom around strike origin
      const cx = sx(b.slot.sx);
      const cy = sy(b.slot.sy + 0.08);
      const cr = sr(b.slot.cloudR * 1.45);
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
      cg.addColorStop(0, `rgba(${b.slot.glow}, ${0.42 * inten})`);
      cg.addColorStop(0.48, `rgba(${b.slot.glow}, ${0.14 * inten})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();

      // Subtle horizon sheet-lightning flash
      ctx.fillStyle = `rgba(${b.slot.glow}, ${0.075 * inten})`;
      ctx.fillRect(0, 0, cw, ch);

      const drawPoly = (pts, width, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(sx(pts[0].x), sy(pts[0].y));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(sx(pts[i].x), sy(pts[i].y));
        ctx.stroke();
      };

      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      // Main bolt: wide soft halo -> crisp mid -> white core
      drawPoly(b.main, Math.max(4, dw * 0.009), `rgba(${b.slot.glow}, ${0.28 * inten})`);
      drawPoly(b.main, Math.max(2, dw * 0.0038), `rgba(${b.slot.glow}, ${0.72 * inten})`);
      drawPoly(b.main, Math.max(1, dw * 0.0016), `rgba(255,253,245,${0.98 * inten})`);
      // Secondary jagged forks
      for (const br of b.branches) {
        drawPoly(br, Math.max(2, dw * 0.0042), `rgba(${b.slot.glow}, ${0.24 * inten})`);
        drawPoly(br, Math.max(0.8, dw * 0.0012), `rgba(255,253,245,${0.78 * inten})`);
      }
    }
    ctx.restore();

    // 5) Falling broken-bridge stone debris & crumbling dust puffs
    ctx.save();
    for (const p of dust) {
      const a = p.alpha * (1 - p.age / p.life);
      const px = sx(p.x), py = sy(p.y), rad = sr(p.r);
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, `rgba(170, 176, 184, ${a})`);
      g.addColorStop(1, 'rgba(170, 176, 184, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const b of debris) {
      const fade = Math.max(0, 1 - Math.pow(b.age / b.life, 2.4));
      const px = sx(b.x), py = sy(b.y);
      const sz = Math.max(2.0, sr(b.sz));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(b.rot);
      ctx.globalAlpha = 0.88 * fade;
      ctx.fillStyle = `rgb(${b.shade - 22}, ${b.shade - 20}, ${b.shade - 16})`;
      ctx.beginPath();
      // Angular broken stone chip silhouette
      ctx.moveTo(-sz, -sz * 0.35);
      ctx.lineTo(-sz * 0.15, -sz * 0.9);
      ctx.lineTo(sz * 0.85, -sz * 0.45);
      ctx.lineTo(sz * 0.72, sz * 0.65);
      ctx.lineTo(-sz * 0.45, sz * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(235, 224, 198, ${0.28 * fade})`;
      ctx.fillRect(-sz * 0.5, -sz * 0.6, sz * 0.7, sz * 0.35);
      ctx.restore();
    }
    ctx.restore();
  }

  // Register both canvases (Entry Gate + Hero)
  const targets = [];
  function registerCanvas(id) {
    const el = document.getElementById(id);
    if (!el) return;
    targets.push({ el, ctx: el.getContext('2d'), w: 0, h: 0, id });
  }
  registerCanvas('gateSceneCanvas');
  registerCanvas('heroSceneCanvas');

  function resizeAll() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const t of targets) {
      const rect = t.el.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width * dpr));
      const nh = Math.max(1, Math.round(rect.height * dpr));
      if (t.el.width !== nw || t.el.height !== nh) {
        t.el.width = nw;
        t.el.height = nh;
      }
      t.w = nw;
      t.h = nh;
    }
  }
  resizeAll();
  window.addEventListener('resize', resizeAll);

  const preloader = document.getElementById('preloader');
  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const sec = now * 0.001;

    stepWorld(dt);

    const gateOpen = preloader && !preloader.classList.contains('done');
    const heroVisible = window.scrollY < window.innerHeight * 1.15;

    for (const t of targets) {
      if (t.id === 'gateSceneCanvas' && !gateOpen) continue;
      if (t.id === 'heroSceneCanvas' && !heroVisible) continue;
      if (t.w < 2 || t.h < 2) resizeAll();
      drawScene(t.ctx, t.w, t.h, sec);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
