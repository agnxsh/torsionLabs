// Torsion Labs — Detailed Swarm Loader
// ~2,600 particles fly as a swarm (curved paths + motion trails) between five richly detailed vignettes:
//   01 AI Orchestration · 02 Voice & Video AI · 03 Growth Hacking · 04 Ethereum · 05 Post-Quantum AI
// then resolve into the wordmark and burst into the site.
// Layers: #loader-canvas (stage + line art) → #loader-particles (swarm with trails) → #loader-fg (labels / occluders).
(function () {
  'use strict';
  const loader = document.getElementById('torsion-loader');
  if (!loader) return;

  const bgCanvas = document.getElementById('loader-canvas');
  const pCanvas = document.getElementById('loader-particles');
  const fgCanvas = document.getElementById('loader-fg');
  const bg = bgCanvas.getContext('2d');
  const pc = pCanvas.getContext('2d');
  const fg = fgCanvas.getContext('2d');

  const idxEl = document.getElementById('loader-scene-idx');
  const nameEl = document.getElementById('loader-scene-name');
  const capEl = document.getElementById('loader-caption');
  const pctEl = document.getElementById('loader-pct');
  const skipBtn = document.getElementById('loader-skip');
  const segEls = Array.from(document.querySelectorAll('.loader-segments i'));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SCENE_DUR = reduce ? 0.6 : 1.65;
  const FINALE_DUR = reduce ? 0.9 : 2.3;
  const MORPH = reduce ? 0.35 : 0.78;

  const TAU = Math.PI * 2;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const MONO = '"IBM Plex Mono", ui-monospace, monospace';
  const SANS = '"Plus Jakarta Sans", ui-sans-serif, sans-serif';
  const DISPLAY = '"Space Grotesk", "Plus Jakarta Sans", sans-serif';

  let W = 0, H = 0, DPR = 1, cx = 0, cy = 0, S = 1;
  const P = (x, y) => [cx + x * S, cy + y * S];

  // Build a path in unit coordinates on a pixel-space context (stroke widths stay in px)
  function unitPath(c, fn) {
    c.save();
    c.setTransform(DPR * S, 0, 0, DPR * S, DPR * cx, DPR * cy);
    fn(c);
    c.restore();
  }

  function label(c, text, x, y, opt = {}) {
    const [px, py] = P(x, y);
    c.font = `${opt.weight || 500} ${opt.size || 10}px ${opt.font || MONO}`;
    c.textAlign = opt.align || 'center';
    c.textBaseline = 'middle';
    c.fillStyle = opt.color || `rgba(226,232,240,${opt.alpha == null ? 0.72 : opt.alpha})`;
    c.fillText(text, px + (opt.dx || 0), py + (opt.dy || 0));
  }

  function pill(c, text, x, y, col, a, opt = {}) {
    const [px, py] = P(x, y);
    c.font = `500 ${opt.size || 10}px ${MONO}`;
    const tw = c.measureText(text).width + 20;
    const h = (opt.size || 10) + 10;
    c.fillStyle = `rgba(2,4,10,${0.9 * a})`;
    c.strokeStyle = rgba(col, 0.4 * a);
    c.lineWidth = 1;
    c.beginPath();
    if (c.roundRect) c.roundRect(px - tw / 2, py - h / 2, tw, h, h / 2); else c.rect(px - tw / 2, py - h / 2, tw, h);
    c.fill(); c.stroke();
    c.fillStyle = `rgba(226,232,240,${0.9 * a})`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, px, py + 0.5);
  }

  // ------------------------------------------------------------------
  // Shape sampler: rasterize vector art in unit space, return dense random points on it
  // ------------------------------------------------------------------
  const off = document.createElement('canvas');
  const og = off.getContext('2d', { willReadFrequently: true });
  function sample(drawFn, count, opt = {}) {
    const span = opt.span || 2.5;
    const w = Math.max(16, Math.ceil(S * span));
    const h = Math.max(16, Math.ceil(S * (opt.spanY || span)));
    off.width = w; off.height = h;
    og.setTransform(S, 0, 0, S, w / 2, h / 2);
    og.fillStyle = '#fff';
    og.strokeStyle = '#fff';
    og.lineJoin = 'round';
    og.lineCap = 'round';
    og.lineWidth = (opt.lw || 1.4) / S;
    drawFn(og, w, h);
    const data = og.getImageData(0, 0, w, h).data;
    const cand = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 110) cand.push(x, y);
      }
    }
    const out = new Float32Array(count * 2);
    const nC = cand.length / 2;
    if (!nC) return out;
    for (let k = 0; k < count; k++) {
      const r = (Math.random() * nC) | 0;
      out[k * 2] = (cand[r * 2] - w / 2 + Math.random() - 0.5) / S;
      out[k * 2 + 1] = (cand[r * 2 + 1] - h / 2 + Math.random() - 0.5) / S;
    }
    return out;
  }

  // Group helper: fractions → start offsets
  function groups(N, fr) {
    const b = [0];
    let s = 0;
    fr.forEach((f, k) => { s += k === fr.length - 1 ? N - s : Math.floor(N * f); b.push(s); });
    b[b.length - 1] = N;
    return b;
  }
  function gidx(b, i) { let g = 0; while (i >= b[g + 1]) g++; return g; }

  // Shared per-particle random streams
  let N = 0;
  let R1, R2, R3, R4;

  // ==================================================================
  // 01 — AI ORCHESTRATION
  // ==================================================================
  function makeOrchestration() {
    const nodes = [
      { x: -0.98, y: 0, r: 0.05, l: 'prompt' },
      { x: -0.62, y: 0, r: 0.07, l: 'planner' },
      { x: -0.2, y: 0, r: 0.12, l: 'router' },
      { x: 0.3, y: -0.66, r: 0.048, l: 'claude' },
      { x: 0.3, y: -0.4, r: 0.048, l: 'gemini' },
      { x: 0.3, y: -0.13, r: 0.048, l: 'gpt' },
      { x: 0.3, y: 0.13, r: 0.048, l: 'llama' },
      { x: 0.3, y: 0.4, r: 0.048, l: 'mistral' },
      { x: 0.3, y: 0.66, r: 0.048, l: 'local' },
      { x: 0.7, y: 0, r: 0.08, l: 'evals' },
      { x: 1.0, y: 0, r: 0.05, l: 'ship' },
      { x: 0.22, y: -0.97, r: 0.045, l: 'memory' }
    ];
    const edges = [];
    const E = (a, b, c0, c1, order, dashed) => edges.push({ a, b, c: [c0, c1], order, dashed: !!dashed });
    E(0, 1, -0.8, 0, 0);
    E(1, 2, -0.41, 0, 1);
    for (let m = 3; m <= 8; m++) E(2, m, 0.02, nodes[m].y, 2 + (m - 3) * 0.25);
    for (let m = 3; m <= 8; m++) E(m, 9, 0.52, nodes[m].y * 0.55, 4 + (m - 3) * 0.2);
    E(9, 10, 0.85, 0, 5.6);
    E(9, 11, 0.64, -0.84, 6, true);
    E(11, 1, -0.5, -0.94, 6.6, true);

    function bez(e, s, o) {
      const A = nodes[e.a], B = nodes[e.b], mt = 1 - s;
      o.x = mt * mt * A.x + 2 * mt * s * e.c[0] + s * s * B.x;
      o.y = mt * mt * A.y + 2 * mt * s * e.c[1] + s * s * B.y;
    }
    const tmp = { x: 0, y: 0 };
    edges.forEach((e) => {
      let L = 0, lx = null, ly = 0;
      for (let k = 0; k <= 16; k++) {
        bez(e, k / 16, tmp);
        if (lx !== null) L += Math.hypot(tmp.x - lx, tmp.y - ly);
        lx = tmp.x; ly = tmp.y;
      }
      e.len = L;
    });
    const edgeAppear = (e, u) => clamp01(u * 4 - e.order * 0.32);

    let G, nodeOf, edgeOf;
    return {
      name: 'AI Orchestration',
      caption: 'Planner → router → model swarm → evals → ship, with memory feedback',
      color: [96, 165, 250],
      prepare() {
        G = groups(N, [0.2, 0.46, 0.08, 0.14, 0.12]);
        nodeOf = new Uint8Array(N);
        edgeOf = new Uint8Array(N);
        const totR = nodes.reduce((s, n) => s + n.r, 0);
        const totL = edges.reduce((s, e) => s + e.len, 0);
        for (let i = 0; i < N; i++) {
          let r = R1[i] * totR, k = 0;
          while (k < nodes.length - 1 && r > nodes[k].r) { r -= nodes[k].r; k++; }
          nodeOf[i] = k;
          let l = R2[i] * totL, m = 0;
          while (m < edges.length - 1 && l > edges[m].len) { l -= edges[m].len; m++; }
          edgeOf[i] = m;
        }
      },
      target(i, t, u, o) {
        o.k = 0;
        const g = gidx(G, i);
        if (g === 0) {
          const n = nodes[nodeOf[i]];
          const a = R3[i] * TAU + t * (nodeOf[i] % 2 ? 0.7 : -0.5);
          const inner = nodeOf[i] === 2 && (i & 3) === 0;
          const rr = n.r * (inner ? 0.45 : 0.9 + 0.1 * Math.sin(t * 3 + i));
          o.x = n.x + Math.cos(a) * rr;
          o.y = n.y + Math.sin(a) * rr;
          if (inner) o.k = 1;
          return;
        }
        if (g === 1) {
          const e = edges[edgeOf[i]];
          const s = ((R3[i] + t * 0.4 / Math.max(0.35, e.len)) % 1) * edgeAppear(e, u);
          bez(e, s, o);
          o.x += (R4[i] - 0.5) * 0.014;
          o.y += (R1[i] - 0.5) * 0.014;
          o.k = i % 9 === 0 ? 1 : 0;
          return;
        }
        if (g === 2) {
          const j = i - G[2];
          const sat = j % 12;
          const n = nodes[3 + (sat >> 1)];
          const oa = t * 1.6 + (sat & 1) * Math.PI + sat;
          const sx = n.x + Math.cos(oa) * 0.1, sy = n.y + Math.sin(oa) * 0.06;
          const a = R3[i] * TAU + t * 3;
          o.x = sx + Math.cos(a) * 0.016;
          o.y = sy + Math.sin(a) * 0.016;
          return;
        }
        if (g === 3) {
          const j = i - G[3];
          const n = nodes[2];
          const outer = j & 1;
          const segs = outer ? 36 : 18;
          const seg = (j >> 1) % segs;
          const a = ((seg + R3[i] * 0.5) / segs) * TAU + t * (outer ? -0.4 : 0.7);
          const R = outer ? 0.235 : 0.185;
          o.x = n.x + Math.cos(a) * R;
          o.y = n.y + Math.sin(a) * R;
          o.k = outer ? 2 : 0;
          return;
        }
        const a = R3[i] * TAU + t * 0.08 * (1 + (i % 5) * 0.2);
        const R = 0.6 + R4[i] * 0.65;
        o.x = Math.cos(a) * R * 1.15;
        o.y = Math.sin(a) * R * 0.78;
        o.k = 2;
      },
      drawBack(c, u, t, a, col) {
        c.lineWidth = 1;
        edges.forEach((e) => {
          const ap = edgeAppear(e, u);
          if (ap <= 0) return;
          c.strokeStyle = rgba(col, (e.dashed ? 0.3 : 0.16) * a);
          if (e.dashed) c.setLineDash([3, 5]);
          c.beginPath();
          const steps = Math.max(2, Math.ceil(24 * ap));
          for (let k = 0; k <= steps; k++) {
            bez(e, (k / steps) * ap, tmp);
            const [x, y] = P(tmp.x, tmp.y);
            if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
          c.setLineDash([]);
        });
        const n = nodes[2];
        const [rx, ry] = P(n.x, n.y);
        for (let k = 0; k < 2; k++) {
          const pr = (t * 0.9 + k * 0.5) % 1;
          c.strokeStyle = rgba(col, (1 - pr) * 0.4 * a);
          c.beginPath(); c.arc(rx, ry, (0.12 + pr * 0.4) * S, 0, TAU); c.stroke();
        }
        c.strokeStyle = rgba(col, 0.35 * a);
        for (let k = 0; k < 48; k++) {
          const ang = (k / 48) * TAU + t * 0.2;
          const r0 = 0.26 * S, r1 = (k % 4 === 0 ? 0.285 : 0.272) * S;
          c.beginPath();
          c.moveTo(rx + Math.cos(ang) * r0, ry + Math.sin(ang) * r0);
          c.lineTo(rx + Math.cos(ang) * r1, ry + Math.sin(ang) * r1);
          c.stroke();
        }
      },
      drawFront(c, u, t, a, col) {
        nodes.forEach((n, k) => {
          if (k >= 3 && k <= 8) {
            label(c, n.l, n.x + n.r + 0.05, n.y, { align: 'left', alpha: 0.8 * a });
          } else if (k === 11) {
            label(c, 'memory', n.x, n.y, { dy: -n.r * S - 12, alpha: 0.75 * a });
          } else if (k === 2) {
            label(c, 'router', n.x, n.y + 0.29, { dy: 8, alpha: 0.85 * a });
            label(c, `${(17800 + Math.floor((t * 997) % 600)).toLocaleString()} tok/s`, n.x, n.y + 0.29, { dy: 22, alpha: 0.45 * a });
          } else {
            label(c, n.l, n.x, n.y + n.r, { dy: 14, alpha: 0.8 * a });
          }
        });
        label(c, `pass ${(98.4 + (Math.sin(t * 2) + 1) * 0.4).toFixed(1)}%`, nodes[9].x, nodes[9].y + nodes[9].r, { dy: 28, alpha: 0.45 * a });
        label(c, '42ms', 0.06, -0.5, { alpha: 0.4 * a, size: 9 });
        label(c, '61ms', 0.06, 0.5, { alpha: 0.4 * a, size: 9 });
        label(c, 'feedback loop', 0.22, -0.97, { dx: 70, alpha: 0.35 * a, size: 9, align: 'left' });
      }
    };
  }

  // ==================================================================
  // 02 — VOICE & VIDEO AI
  // ==================================================================
  function makeMedia() {
    const MOUTH = [-0.21, 0.11];
    const FR = { x0: 0.08, x1: 1.02, y0: -0.4, y1: 0.4 };
    const AV = [0.55, -0.04];
    const amp = (t) => clamp01(0.45 + 0.35 * Math.sin(t * 11) * Math.sin(t * 3.7) + 0.2 * Math.sin(t * 23));
    const BARS = 32;
    const barH = (b, t) =>
      0.03 + 0.3 * Math.abs(Math.sin(b * 0.5 + t * 5.4)) * (0.5 + 0.5 * Math.sin(t * 2.1 + b * 0.7)) * (0.6 + 0.4 * amp(t));

    function headPath(g) {
      g.beginPath();
      g.moveTo(-0.82, 0.62);
      g.quadraticCurveTo(-0.86, 0.3, -0.92, 0.05);
      g.quadraticCurveTo(-0.98, -0.45, -0.62, -0.6);
      g.quadraticCurveTo(-0.38, -0.66, -0.32, -0.4);
      g.quadraticCurveTo(-0.3, -0.27, -0.27, -0.2);
      g.lineTo(-0.18, -0.02);
      g.quadraticCurveTo(-0.17, 0.03, -0.24, 0.04);
      g.quadraticCurveTo(-0.2, 0.09, -0.23, 0.11);
      g.quadraticCurveTo(-0.19, 0.15, -0.24, 0.18);
      g.quadraticCurveTo(-0.22, 0.27, -0.3, 0.3);
      g.quadraticCurveTo(-0.38, 0.34, -0.44, 0.36);
      g.lineTo(-0.46, 0.62);
    }

    let G, outline, fill, frame, avatar;
    return {
      name: 'Voice & Video AI',
      caption: 'Duplex voice in → neural avatar out, lip-synced in real time',
      color: [232, 121, 249],
      prepare() {
        G = groups(N, [0.17, 0.05, 0.1, 0.1, 0.15, 0.1, 0.05, 0.28]);
        outline = sample((g) => {
          headPath(g); g.stroke();
          g.beginPath(); g.ellipse(-0.66, -0.02, 0.05, 0.09, 0, 0, TAU); g.stroke();
          g.beginPath(); g.arc(-0.33, -0.22, 0.012, 0, TAU); g.fill();
        }, G[1] - G[0], { lw: 1.6 });
        fill = sample((g) => {
          headPath(g); g.lineTo(-0.82, 0.62); g.closePath(); g.fill();
        }, G[2] - G[1]);
        frame = sample((g) => {
          g.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0);
          const L = 0.08, m = 0.035;
          [[FR.x0 - m, FR.y0 - m, 1, 1], [FR.x1 + m, FR.y0 - m, -1, 1], [FR.x0 - m, FR.y1 + m, 1, -1], [FR.x1 + m, FR.y1 + m, -1, -1]].forEach(([x, y, sx, sy]) => {
            g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke();
          });
        }, G[5] - G[4], { lw: 1.4 });
        avatar = sample((g) => {
          g.beginPath(); g.arc(AV[0], AV[1], 0.17, 0, TAU); g.stroke();
          g.beginPath(); g.arc(AV[0] - 0.06, AV[1] - 0.03, 0.016, 0, TAU); g.fill();
          g.beginPath(); g.arc(AV[0] + 0.06, AV[1] - 0.03, 0.016, 0, TAU); g.fill();
          g.beginPath(); g.arc(AV[0], AV[1] + 0.42, 0.28, Math.PI + 0.55, -0.55); g.stroke();
        }, G[6] - G[5], { lw: 1.4 });
      },
      target(i, t, u, o) {
        o.k = 0;
        const g = gidx(G, i);
        const j = i - G[g];
        const A = amp(t);
        if (g === 0) { o.x = outline[j * 2]; o.y = outline[j * 2 + 1]; return; }
        if (g === 1) { o.x = fill[j * 2]; o.y = fill[j * 2 + 1]; o.k = 2; return; }
        if (g === 2) {
          const arc = j % 5;
          const rad = 0.05 + ((t * 0.55 + arc / 5) % 1) * 0.34;
          const ang = lerp(-0.75, 0.75, R3[i]);
          o.x = MOUTH[0] + Math.cos(ang) * rad * (1 + A * 0.08);
          o.y = MOUTH[1] + Math.sin(ang) * rad;
          o.k = rad > 0.28 ? 2 : 0;
          return;
        }
        if (g === 3) {
          const s = (R3[i] + t * 0.55) % 1;
          o.x = lerp(-0.12, FR.x0, s);
          o.y = lerp(0.11, 0, s) + Math.sin(s * TAU * 2 - t * 7) * 0.05 * Math.sin(Math.PI * s) * (0.5 + A) + (R4[i] - 0.5) * 0.03;
          o.k = i % 6 === 0 ? 1 : 0;
          return;
        }
        if (g === 4) { o.x = frame[j * 2]; o.y = frame[j * 2 + 1]; return; }
        if (g === 5) { o.x = avatar[j * 2]; o.y = avatar[j * 2 + 1]; return; }
        if (g === 6) {
          const ang = R3[i] * TAU;
          o.x = AV[0] + Math.cos(ang) * 0.055 * (1 - A * 0.2);
          o.y = AV[1] + 0.08 + Math.sin(ang) * (0.006 + A * 0.038);
          o.k = 1;
          return;
        }
        const cnt = G[8] - G[7];
        const bar = j % BARS;
        const per = Math.ceil(cnt / BARS);
        const h = barH(bar, t) * 0.55;
        o.x = FR.x0 + 0.06 + bar * ((FR.x1 - FR.x0 - 0.12) / (BARS - 1));
        o.y = FR.y1 - 0.05 - ((Math.floor(j / BARS) + 0.5) / per) * h;
        o.k = Math.floor(j / BARS) === per - 1 ? 1 : 0;
      },
      drawBack(c, u, t, a, col) {
        const [x0, y0] = P(FR.x0, FR.y0);
        c.fillStyle = rgba(col, 0.035 * a);
        c.fillRect(x0, y0, (FR.x1 - FR.x0) * S, (FR.y1 - FR.y0) * S);
        const ph = (t * 0.4) % 1;
        const [px, pt] = P(FR.x0 + 0.02 + (FR.x1 - FR.x0 - 0.04) * ph, FR.y0 + 0.02);
        c.strokeStyle = rgba(col, 0.4 * a);
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(px, pt); c.lineTo(px, pt + (FR.y1 - FR.y0 - 0.04) * S); c.stroke();
        c.strokeStyle = rgba(col, 0.14 * a);
        c.setLineDash([2, 4]);
        const [mx, my] = P(MOUTH[0], MOUTH[1]);
        const [fx2, fy2] = P(FR.x0, 0);
        c.beginPath(); c.moveTo(mx, my); c.lineTo(fx2, fy2); c.stroke();
        c.setLineDash([]);
      },
      drawFront(c, u, t, a, col) {
        const [rx, ry] = P(FR.x0 + 0.05, FR.y0 + 0.06);
        c.fillStyle = `rgba(248,113,113,${(Math.sin(t * 6) > 0 ? 0.95 : 0.25) * a})`;
        c.beginPath(); c.arc(rx, ry, 3.5, 0, TAU); c.fill();
        const fr = Math.floor(t * 24) % 24;
        label(c, `REC 00:00:${String(Math.floor(t) % 60).padStart(2, '0')}:${String(fr).padStart(2, '0')}`, FR.x0 + 0.05, FR.y0 + 0.06, { dx: 10, align: 'left', alpha: 0.75 * a, size: 9 });
        label(c, '4K · 120 fps', FR.x1 - 0.04, FR.y0 + 0.06, { align: 'right', alpha: 0.6 * a, size: 9 });
        label(c, 'voice in · 148 ms', -0.6, 0.62, { dy: 16, alpha: 0.75 * a });
        label(c, 'neural avatar · lip-sync locked', (FR.x0 + FR.x1) / 2, FR.y1 + 0.04, { dy: 18, alpha: 0.75 * a });
        label(c, 'TTS → A2F', -0.04, 0.0, { dy: -18, alpha: 0.6 * a, size: 9 });
      }
    };
  }

  // ==================================================================
  // 03 — GROWTH HACKING
  // ==================================================================
  function makeGrowth() {
    const SEED = [-0.92, 0.55];
    const nodes = [{ x: SEED[0], y: SEED[1], gen: 0, parent: -1 }];
    const GENS = 4;
    let prevStart = 0, prevCount = 1;
    for (let gen = 1; gen <= GENS; gen++) {
      const count = Math.pow(3, gen);
      const start = nodes.length;
      for (let k = 0; k < count; k++) {
        const a = lerp(-1.45, -0.12, (k + 0.5) / count) + (Math.random() - 0.5) * (1.3 / count);
        const r = 0.25 * gen + (Math.random() - 0.5) * 0.05;
        nodes.push({ x: SEED[0] + Math.cos(a) * r, y: SEED[1] + Math.sin(a) * r, gen, parent: prevStart + Math.floor(k / 3) });
      }
      prevStart = start; prevCount = count;
    }
    const genAppear = (gen, u) => clamp01((u - (0.02 + gen * 0.13)) / 0.14);

    const OX = 0.22, OY = 0.6, XE = 1.02, YT = -0.62;
    const gc = (s) => (Math.exp(3 * s) - 1) / (Math.exp(3) - 1);
    const curve = (s) => [0.25 + 0.75 * s, 0.58 - 1.15 * gc(s)];
    const reveal = (u) => easeOut(clamp01((u - 0.12) * 1.4));
    const BAR_N = 11;

    let G, axes, nodeOf;
    return {
      name: 'Growth Hacking',
      caption: 'Seeded viral loops compounding into reach — K-factor 1.8',
      color: [52, 211, 153],
      prepare() {
        G = groups(N, [0.18, 0.22, 0.07, 0.17, 0.18, 0.06, 0.12]);
        nodeOf = new Uint16Array(N);
        for (let i = 0; i < N; i++) nodeOf[i] = i % 13 === 0 ? 0 : 1 + Math.floor(R1[i] * (nodes.length - 1));
        axes = sample((g) => {
          g.beginPath(); g.moveTo(OX, OY); g.lineTo(XE, OY); g.moveTo(OX, OY); g.lineTo(OX, YT); g.stroke();
          for (let k = 1; k <= 8; k++) { const x = OX + k * 0.1; g.beginPath(); g.moveTo(x, OY); g.lineTo(x, OY + 0.025); g.stroke(); }
          for (let k = 1; k <= 6; k++) { const y = OY - k * 0.2; g.beginPath(); g.moveTo(OX, y); g.lineTo(OX - 0.025, y); g.stroke(); }
          g.beginPath(); g.moveTo(XE - 0.03, OY - 0.02); g.lineTo(XE, OY); g.lineTo(XE - 0.03, OY + 0.02); g.stroke();
          g.beginPath(); g.moveTo(OX - 0.02, YT + 0.03); g.lineTo(OX, YT); g.lineTo(OX + 0.02, YT + 0.03); g.stroke();
        }, G[3] - G[2], { lw: 1.3 });
      },
      target(i, t, u, o) {
        o.k = 0;
        const g = gidx(G, i);
        const j = i - G[g];
        if (g === 0) {
          const n = nodes[nodeOf[i]];
          const ag = easeOut(genAppear(n.gen, u));
          const p = n.parent >= 0 ? nodes[n.parent] : n;
          const a = R3[i] * TAU + t * 2;
          const rr = n.gen === 0 ? 0.035 : 0.011;
          o.x = lerp(p.x, n.x, ag) + Math.cos(a) * rr;
          o.y = lerp(p.y, n.y, ag) + Math.sin(a) * rr;
          o.k = ag > 0 && ag < 1 ? 1 : n.gen === 0 ? 1 : 0;
          return;
        }
        if (g === 1) {
          const n = nodes[1 + Math.floor(R2[i] * (nodes.length - 1))];
          const p = nodes[n.parent];
          const ag = genAppear(n.gen, u);
          const s = ((R3[i] + t * 0.8) % 1) * ag;
          o.x = lerp(p.x, n.x, s);
          o.y = lerp(p.y, n.y, s);
          o.k = i % 10 === 0 ? 1 : 2;
          return;
        }
        if (g === 2) { o.x = axes[j * 2]; o.y = axes[j * 2 + 1]; o.k = 2; return; }
        if (g === 3) {
          const cnt = G[4] - G[3];
          const [x, y] = curve((j / cnt) * reveal(u));
          o.x = x; o.y = y;
          return;
        }
        if (g === 4) {
          const cnt = G[5] - G[4];
          const bar = j % BAR_N;
          const per = Math.ceil(cnt / BAR_N);
          const q = Math.floor(j / BAR_N) / per;
          const bx = 0.3 + bar * 0.066;
          const topFull = 0.58 - 1.15 * gc((bx - 0.25) / 0.75) * 0.82;
          const grow = easeOut(clamp01(u * 2.2 - 0.25 - bar * 0.08));
          const top = OY - (OY - topFull) * grow;
          const hgt = OY - top, wdt = 0.036;
          let d = q * (2 * hgt + wdt);
          if (d < hgt) { o.x = bx - wdt / 2; o.y = OY - d; }
          else if ((d -= hgt) < wdt) { o.x = bx - wdt / 2 + d; o.y = top; }
          else { d -= wdt; o.x = bx + wdt / 2; o.y = top + d; }
          o.k = 2;
          return;
        }
        if (g === 5) {
          const [hx, hy] = curve(reveal(u));
          const a = R3[i] * TAU + t * 3;
          const r = 0.02 + R4[i] * 0.045;
          o.x = hx + Math.cos(a) * r;
          o.y = hy + Math.sin(a) * r;
          o.k = 1;
          return;
        }
        o.x = 0.26 + R3[i] * 0.74;
        o.y = 0.58 - ((R4[i] + t * 0.22) % 1) * 1.15;
        o.k = 2;
      },
      drawBack(c, u, t, a, col) {
        c.lineWidth = 1;
        c.strokeStyle = rgba(col, 0.12 * a);
        c.beginPath();
        for (let k = 1; k < nodes.length; k++) {
          const n = nodes[k];
          const ag = genAppear(n.gen, u);
          if (ag <= 0) continue;
          const p = nodes[n.parent];
          const [x1, y1] = P(p.x, p.y);
          const [x2, y2] = P(lerp(p.x, n.x, ag), lerp(p.y, n.y, ag));
          c.moveTo(x1, y1); c.lineTo(x2, y2);
        }
        c.stroke();
        const r = reveal(u);
        c.strokeStyle = rgba(col, 0.9 * a);
        c.lineWidth = 2;
        c.beginPath();
        for (let k = 0; k <= 90; k++) {
          const [x, y] = P(...curve((k / 90) * r));
          if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
        c.strokeStyle = rgba(col, 0.06 * a);
        c.lineWidth = 1;
        for (let k = 1; k <= 6; k++) {
          const [x1, y] = P(OX, OY - k * 0.2);
          const [x2] = P(XE, 0);
          c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
        }
      },
      drawFront(c, u, t, a, col) {
        const r = reveal(u);
        const [hx, hy] = P(...curve(r));
        c.fillStyle = `rgba(255,255,255,${0.95 * a})`;
        c.beginPath(); c.arc(hx, hy, 3.5, 0, TAU); c.fill();
        const pctTxt = `+${Math.round(12 + Math.pow(r, 3) * 988).toLocaleString()}%`;
        c.font = `600 15px ${DISPLAY}`;
        const tw = c.measureText(pctTxt).width;
        const lx = hx - 30 - tw, ly = hy + 2;
        c.fillStyle = `rgba(2,4,10,${0.8 * a})`;
        c.beginPath();
        if (c.roundRect) c.roundRect(lx - 8, ly - 12, tw + 16, 24, 12); else c.rect(lx - 8, ly - 12, tw + 16, 24);
        c.fill();
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillStyle = `rgba(248,250,252,${0.95 * a})`;
        c.fillText(pctTxt, lx, ly);
        let visible = 1;
        for (let gen = 1; gen <= GENS; gen++) if (genAppear(gen, u) > 0.5) visible += Math.pow(3, gen);
        label(c, 'seed', SEED[0], SEED[1], { dy: 26, alpha: 0.7 * a });
        label(c, `viral loop · ${visible} nodes`, -0.5, 0.62, { dy: 18, alpha: 0.7 * a });
        label(c, 'K-factor 1.8', OX + 0.06, YT + 0.04, { align: 'left', alpha: 0.75 * a });
        label(c, 'CAC −42% · LTV ×3.1', OX + 0.06, YT + 0.04, { align: 'left', dy: 15, alpha: 0.5 * a });
        label(c, 'time', XE, OY, { align: 'right', dy: 16, alpha: 0.4 * a, size: 9 });
        label(c, 'reach', OX, YT, { align: 'right', dx: -8, alpha: 0.4 * a, size: 9 });
      }
    };
  }

  // ==================================================================
  // 04 — ETHEREUM
  // ==================================================================
  function makeEthereum() {
    const V = [
      [0, -1, 0], [0.6, 0, 0], [0, 0, 0.6], [-0.6, 0, 0], [0, 0, -0.6], [0, 0.32, 0],
      [0.6, 0.24, 0], [0, 0.24, 0.6], [-0.6, 0.24, 0], [0, 0.24, -0.6], [0, 1, 0], [0, 0.56, 0]
    ];
    const F = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
      [10, 6, 7], [10, 7, 8], [10, 8, 9], [10, 9, 6], [11, 7, 6], [11, 8, 7], [11, 9, 8], [11, 6, 9]
    ];
    const EDGES = [];
    const seen = new Set();
    F.forEach((f) => [[f[0], f[1]], [f[1], f[2]], [f[2], f[0]]].forEach(([a, b]) => {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!seen.has(key)) { seen.add(key); EDGES.push([a, b]); }
    }));
    const areas = F.map(([a, b, c]) => {
      const u1 = V[b].map((v, k) => v - V[a][k]);
      const u2 = V[c].map((v, k) => v - V[a][k]);
      const cr = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]];
      return Math.hypot(...cr) / 2;
    });
    const totA = areas.reduce((s, x) => s + x, 0);
    const SC = 0.8, OFF = -0.08, TILT = 0.22;
    const L = (() => { const v = [-0.5, -0.6, -0.62]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
    const BLOCKS = 12;

    const rv = new Float32Array(V.length * 3);
    const faceLit = new Float32Array(F.length);
    const faceZ = new Float32Array(F.length);
    let lastT = -1;

    function rotate(x, y, z, ang, tilt, out, k) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const x1 = x * ca - z * sa, z1 = x * sa + z * ca;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      out[k] = x1;
      out[k + 1] = y * ct - z1 * st;
      out[k + 2] = y * st + z1 * ct;
    }
    function project(x, y, z, o) {
      const persp = 1 / (1 + z * 0.28);
      o.x = x * persp * SC;
      o.y = y * persp * SC + OFF;
      return persp;
    }
    function update(t) {
      if (t === lastT) return;
      lastT = t;
      const ang = t * 0.9;
      for (let k = 0; k < V.length; k++) rotate(V[k][0], V[k][1], V[k][2], ang, TILT, rv, k * 3);
      F.forEach(([a, b, c], f) => {
        const ax = rv[a * 3], ay = rv[a * 3 + 1], az = rv[a * 3 + 2];
        const u1 = [rv[b * 3] - ax, rv[b * 3 + 1] - ay, rv[b * 3 + 2] - az];
        const u2 = [rv[c * 3] - ax, rv[c * 3 + 1] - ay, rv[c * 3 + 2] - az];
        const n = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]];
        const nl = Math.hypot(...n) || 1;
        faceLit[f] = Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl);
        faceZ[f] = (az + rv[b * 3 + 2] + rv[c * 3 + 2]) / 3;
      });
    }
    const tmp3 = new Float32Array(3);
    function blockPos(k, t, o) {
      const th = (k / BLOCKS) * TAU + t * 0.35;
      rotate(Math.cos(th) * 1.12, 0.05, Math.sin(th) * 1.12, 0, 0.38, tmp3, 0);
      const persp = project(tmp3[0], tmp3[1], tmp3[2], o);
      return { persp, z: tmp3[2] };
    }
    const bp = { x: 0, y: 0 };

    let G, faceOf;
    return {
      name: 'Ethereum',
      caption: 'MEV-aware block building, private orderflow and core protocol R&D',
      color: [129, 140, 248],
      prepare() {
        G = groups(N, [0.44, 0.16, 0.16, 0.16, 0.08]);
        faceOf = new Uint8Array(N);
        for (let i = 0; i < N; i++) {
          let r = R3[i] * totA, f = 0;
          while (f < F.length - 1 && r > areas[f]) { r -= areas[f]; f++; }
          faceOf[i] = f;
        }
      },
      target(i, t, u, o) {
        update(t);
        o.k = 0;
        const g = gidx(G, i);
        const j = i - G[g];
        if (g === 0) {
          const f = faceOf[i];
          const [a, b, c] = F[f];
          const r1 = Math.sqrt(R1[i]), r2 = R2[i];
          const wa = 1 - r1, wb = r1 * (1 - r2), wc = r1 * r2;
          const x = rv[a * 3] * wa + rv[b * 3] * wb + rv[c * 3] * wc;
          const y = rv[a * 3 + 1] * wa + rv[b * 3 + 1] * wb + rv[c * 3 + 1] * wc;
          const z = rv[a * 3 + 2] * wa + rv[b * 3 + 2] * wb + rv[c * 3 + 2] * wc;
          project(x, y, z, o);
          o.k = faceZ[f] > 0.05 ? 2 : faceLit[f] > 0.8 ? 1 : 0;
          return;
        }
        if (g === 1) {
          const [a, b] = EDGES[j % EDGES.length];
          const s = R3[i];
          const x = lerp(rv[a * 3], rv[b * 3], s), y = lerp(rv[a * 3 + 1], rv[b * 3 + 1], s), z = lerp(rv[a * 3 + 2], rv[b * 3 + 2], s);
          project(x, y, z, o);
          o.k = z < 0 ? 1 : 2;
          return;
        }
        if (g === 2) {
          const k = j % BLOCKS;
          const { persp, z } = blockPos(k, t, bp);
          const half = 0.042 * persp;
          let d = R3[i] * 4;
          let ox, oy;
          if (d < 1) { ox = -half + d * 2 * half; oy = -half; }
          else if (d < 2) { ox = half; oy = -half + (d - 1) * 2 * half; }
          else if (d < 3) { ox = half - (d - 2) * 2 * half; oy = half; }
          else { ox = -half; oy = half - (d - 3) * 2 * half; }
          o.x = bp.x + ox;
          o.y = bp.y + oy;
          const newest = Math.floor(u * BLOCKS * 0.999);
          o.k = k === newest ? 1 : z > 0.25 ? 2 : 0;
          return;
        }
        if (g === 3) {
          const s = (R3[i] + t * 0.45) % 1;
          const e = s * s;
          const R0 = 1.5 + R4[i] * 0.5;
          const r = R0 * (1 - e);
          const ang = R1[i] * TAU + e * 2.2;
          o.x = Math.cos(ang) * r * 1.1;
          o.y = Math.sin(ang) * r * 0.82 + OFF * e;
          o.k = s > 0.85 ? 1 : 2;
          return;
        }
        const a = R3[i] * TAU + t * 0.25;
        rotate(Math.cos(a) * 1.32, 0.05, Math.sin(a) * 1.32, 0, 0.38, tmp3, 0);
        project(tmp3[0], tmp3[1], tmp3[2], o);
        o.k = 2;
      },
      drawBack(c, u, t, a, col) {
        c.lineWidth = 1;
        const pts = [];
        for (let k = 0; k < BLOCKS; k++) {
          const q = { x: 0, y: 0 };
          const info = blockPos(k, t, q);
          pts.push([q, info.z]);
        }
        for (let k = 0; k < BLOCKS; k++) {
          const [q1, z1] = pts[k];
          const [q2, z2] = pts[(k + 1) % BLOCKS];
          const [x1, y1] = P(q1.x, q1.y), [x2, y2] = P(q2.x, q2.y);
          c.strokeStyle = rgba(col, ((z1 + z2) / 2 > 0.2 ? 0.1 : 0.35) * a);
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        }
        update(t);
        c.strokeStyle = rgba(col, 0.22 * a);
        c.beginPath();
        EDGES.forEach(([e0, e1]) => {
          const o1 = { x: 0, y: 0 }, o2 = { x: 0, y: 0 };
          project(rv[e0 * 3], rv[e0 * 3 + 1], rv[e0 * 3 + 2], o1);
          project(rv[e1 * 3], rv[e1 * 3 + 1], rv[e1 * 3 + 2], o2);
          const [x1, y1] = P(o1.x, o1.y), [x2, y2] = P(o2.x, o2.y);
          c.moveTo(x1, y1); c.lineTo(x2, y2);
        });
        c.stroke();
      },
      drawFront(c, u, t, a, col) {
        const blk = 21490812 + Math.floor(u * BLOCKS);
        label(c, `block #${blk.toLocaleString()} · builder bid ${(0.48 + u * 0.04).toFixed(3)} ETH`, 0, 0.98, { alpha: 0.8 * a });
        label(c, `${180 + Math.floor(u * 12)} bundles · gas 28.4M / 30M · relay ✓`, 0, 0.98, { dy: 16, alpha: 0.5 * a });
        const newest = Math.floor(u * BLOCKS * 0.999);
        const q = { x: 0, y: 0 };
        blockPos(newest, t, q);
        label(c, 'new block', q.x, q.y, { dy: -16, alpha: 0.7 * a, size: 9 });
      }
    };
  }

  // ==================================================================
  // 05 — POST-QUANTUM AI
  // ==================================================================
  function makePQAI() {
    const B1 = [0.17, 0.035], B2 = [0.05, 0.155];
    const LAT = [];
    for (let m = -9; m <= 9; m++) {
      for (let n = -7; n <= 7; n++) {
        const x = m * B1[0] + n * B2[0], y = m * B1[1] + n * B2[1];
        if (Math.abs(x) <= 1.1 && Math.abs(y) <= 0.82) LAT.push([x, y]);
      }
    }
    const LAYERS = [[-0.26, 3], [-0.09, 5], [0.09, 5], [0.26, 2]];
    const NN = [];
    LAYERS.forEach(([x, c], li) => {
      for (let k = 0; k < c; k++) NN.push({ x, y: lerp(-0.3, 0.2, (k + 0.5) / c), layer: li });
    });
    const NE = [];
    NN.forEach((a, ia) => NN.forEach((b, ib) => { if (b.layer === a.layer + 1) NE.push([ia, ib]); }));
    const SH_A = 0.5, SH_B = 0.64;
    const LOCK_C = [0, 0.38];
    const TGT = [0.62, -0.5];

    function shieldPath(g, s = 1) {
      g.beginPath();
      g.moveTo(0, -0.62 * s);
      g.lineTo(0.48 * s, -0.44 * s);
      g.lineTo(0.48 * s, 0.02 * s);
      g.quadraticCurveTo(0.46 * s, 0.4 * s, 0, 0.62 * s);
      g.quadraticCurveTo(-0.46 * s, 0.4 * s, -0.48 * s, 0.02 * s);
      g.lineTo(-0.48 * s, -0.44 * s);
      g.closePath();
    }
    function lockPath(g) {
      g.save();
      g.translate(LOCK_C[0], LOCK_C[1]);
      g.scale(0.62, 0.62);
      g.beginPath(); g.arc(0, -0.07, 0.085, Math.PI, 0); g.lineTo(0.085, -0.02); g.moveTo(-0.085, -0.07); g.lineTo(-0.085, -0.02); g.stroke();
      g.strokeRect(-0.13, -0.02, 0.26, 0.2);
      g.beginPath(); g.arc(0, 0.06, 0.024, 0, TAU); g.fill();
      g.fillRect(-0.008, 0.06, 0.016, 0.06);
      g.restore();
    }
    const shieldP = (u) => ease(clamp01((u - 0.3) / 0.35));
    const arrowsA = (u) => 1 - ease(clamp01((u - 0.28) / 0.22));
    const nnA = (u) => ease(clamp01((u - 0.45) / 0.3));
    const lockA = (u) => easeOut(clamp01((u - 0.62) / 0.25));

    let G, shield, lock, nearest;
    return {
      name: 'Post-Quantum AI',
      caption: 'Lattice cryptography sealing verifiable AI inference',
      color: [34, 211, 238],
      prepare() {
        G = groups(N, [0.3, 0.14, 0.09, 0.21, 0.05, 0.11, 0.1]);
        shield = sample((g) => { shieldPath(g, 1); g.stroke(); shieldPath(g, 0.9); g.stroke(); }, G[2] - G[1], { lw: 1.4 });
        lock = sample((g) => lockPath(g), G[5] - G[4], { lw: 1.5 });
        let best = 1e9;
        LAT.forEach((p) => { const d = Math.hypot(p[0] - TGT[0], p[1] - TGT[1]); if (d < best) { best = d; nearest = p; } });
      },
      target(i, t, u, o) {
        o.k = 0;
        const g = gidx(G, i);
        const j = i - G[g];
        const sp = shieldP(u);
        if (g === 0) {
          const p = LAT[j % LAT.length];
          const d = Math.hypot(p[0], p[1]);
          const ap = easeOut(clamp01((u * 2.6 - d) * 2.5));
          const k = Math.floor(j / LAT.length);
          const r = 0.006 * (k % 3);
          let x = p[0] * ap + Math.cos(t * 2 + i) * r;
          let y = p[1] * ap + Math.sin(t * 2 + i) * r;
          const e = (x / SH_A) ** 2 + (y / SH_B) ** 2;
          if (sp > 0 && e < 1 && e > 1e-4) {
            const push = lerp(1, 1.04 / Math.sqrt(e), sp);
            x *= push; y *= push;
          }
          o.x = x; o.y = y;
          o.k = p === nearest ? 1 : 2;
          return;
        }
        if (g === 1) {
          const sx = shield[j * 2], sy = shield[j * 2 + 1];
          const rev = ((Math.atan2(sy, sx) + Math.PI / 2) / TAU + 1) % 1;
          if (rev <= sp) { o.x = sx; o.y = sy; o.k = 0; }
          else { o.x = 0; o.y = -0.62; o.k = 2; }
          return;
        }
        if (g === 2) {
          const n = NN[j % NN.length];
          const a = R3[i] * TAU + t * 2.4;
          const na = nnA(u);
          o.x = lerp(0, n.x + Math.cos(a) * 0.026, na);
          o.y = lerp(-0.05, n.y + Math.sin(a) * 0.026, na);
          o.k = na > 0.5 && (i & 1) ? 1 : 0;
          return;
        }
        if (g === 3) {
          const [ia, ib] = NE[j % NE.length];
          const A = NN[ia], B = NN[ib];
          const s = (R3[i] + t * 0.9) % 1;
          const na = nnA(u);
          o.x = lerp(0, lerp(A.x, B.x, s), na);
          o.y = lerp(-0.05, lerp(A.y, B.y, s), na);
          o.k = i % 5 === 0 ? 1 : 2;
          return;
        }
        if (g === 4) {
          const la = lockA(u);
          o.x = lerp(LOCK_C[0], lock[j * 2], la);
          o.y = lerp(LOCK_C[1], lock[j * 2 + 1], la);
          o.k = 1;
          return;
        }
        if (g === 5) {
          const segs = 40;
          const seg = j % segs;
          const a = ((seg + R3[i] * 0.6) / segs) * TAU + t * 0.5;
          const R = lerp(0.2, 1, sp);
          o.x = Math.cos(a) * 0.76 * R;
          o.y = Math.sin(a) * 0.82 * R;
          o.k = seg % 9 === 0 ? 1 : 2;
          return;
        }
        const p = LAT[Math.floor(R1[i] * LAT.length)];
        const s = (R3[i] + t * 0.6) % 1;
        if (sp < 0.2) { o.x = p[0]; o.y = p[1]; o.k = 2; return; }
        const ang = Math.atan2(p[1], p[0]);
        const bx = Math.cos(ang) * SH_A * 1.02, by = Math.sin(ang) * SH_B * 1.02;
        const e = easeOut(s);
        o.x = lerp(p[0], bx, e);
        o.y = lerp(p[1], by, e);
        o.k = s > 0.7 ? 1 : 2;
      },
      drawBack(c, u, t, a, col) {
        const f = clamp01(u * 1.6);
        c.lineWidth = 1;
        c.strokeStyle = rgba(col, 0.06 * a * f);
        c.beginPath();
        for (let m = -9; m <= 9; m++) {
          const [x1, y1] = P(m * B1[0] - 7 * B2[0], m * B1[1] - 7 * B2[1]);
          const [x2, y2] = P(m * B1[0] + 7 * B2[0], m * B1[1] + 7 * B2[1]);
          c.moveTo(x1, y1); c.lineTo(x2, y2);
        }
        for (let n = -7; n <= 7; n++) {
          const [x1, y1] = P(-9 * B1[0] + n * B2[0], -9 * B1[1] + n * B2[1]);
          const [x2, y2] = P(9 * B1[0] + n * B2[0], 9 * B1[1] + n * B2[1]);
          c.moveTo(x1, y1); c.lineTo(x2, y2);
        }
        c.stroke();
        const na = nnA(u);
        if (na > 0) {
          c.strokeStyle = rgba(col, 0.12 * na * a);
          c.beginPath();
          NE.forEach(([ia, ib]) => {
            const [x1, y1] = P(NN[ia].x, NN[ia].y), [x2, y2] = P(NN[ib].x, NN[ib].y);
            c.moveTo(x1, y1); c.lineTo(x2, y2);
          });
          c.stroke();
        }
      },
      drawFront(c, u, t, a, col) {
        const aa = arrowsA(u) * a;
        if (aa > 0.01) {
          const [ox, oy] = P(0, 0);
          [[B1, 'b₁'], [B2, 'b₂']].forEach(([b, lb]) => {
            const [ex, ey] = P(b[0] * 2, b[1] * 2);
            c.strokeStyle = rgba(col, 0.95 * aa);
            c.lineWidth = 2;
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(ex, ey); c.stroke();
            const ang = Math.atan2(ey - oy, ex - ox);
            c.fillStyle = rgba(col, 0.95 * aa);
            c.beginPath();
            c.moveTo(ex, ey);
            c.lineTo(ex - 8 * Math.cos(ang - 0.4), ey - 8 * Math.sin(ang - 0.4));
            c.lineTo(ex - 8 * Math.cos(ang + 0.4), ey - 8 * Math.sin(ang + 0.4));
            c.closePath(); c.fill();
            label(c, lb, b[0] * 2, b[1] * 2, { dx: 10, dy: -6, align: 'left', alpha: 0.85 * aa, size: 11 });
          });
          const [tx, ty] = P(TGT[0], TGT[1]);
          const [nx, ny] = P(nearest[0], nearest[1]);
          c.setLineDash([3, 3]);
          c.strokeStyle = `rgba(251,191,36,${0.85 * aa})`;
          c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(tx, ty); c.lineTo(nx, ny); c.stroke();
          c.setLineDash([]);
          c.fillStyle = `rgba(251,191,36,${0.95 * aa})`;
          c.beginPath(); c.arc(tx, ty, 3.5, 0, TAU); c.fill();
          label(c, 't = As + e', TGT[0], TGT[1], { dx: 10, align: 'left', alpha: 0.85 * aa });
        }
        const sp = shieldP(u);
        if (sp > 0) {
          unitPath(c, (g) => shieldPath(g, 1));
          const Lp = 3.4 * S;
          c.setLineDash([Lp * sp, Lp]);
          c.strokeStyle = rgba(col, 0.5 * a);
          c.lineWidth = 1;
          c.stroke();
          c.setLineDash([]);
        }
        const la = lockA(u);
        if (la > 0) {
          pill(c, 'ML-KEM-768 · ML-DSA-65', 0, 0.76, col, la * a);
          if (u > 0.78) {
            const va = clamp01((u - 0.78) / 0.12) * a;
            pill(c, 'zk-proof ✓ inference verified', 0, -0.78, [52, 211, 153], va);
          }
        }
      }
    };
  }

  // ==================================================================
  // FINALE — wordmark
  // ==================================================================
  function makeFinale() {
    let pts = new Float32Array(2), sub = new Float32Array(2), G;
    return {
      name: 'Torsion Labs',
      caption: 'Digital factory online',
      color: [191, 219, 254],
      prepare() {
        G = groups(N, [0.9, 0.1]);
        const span = W / S;
        const spanY = 1.6;
        const fs = Math.min(W * 0.125, 124);
        pts = sample((g, w, h) => {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.font = `700 ${fs}px ${DISPLAY}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('Torsion Labs', w / 2, h / 2 - fs * 0.1);
        }, G[1] - G[0], { span, spanY });
        sub = sample((g, w, h) => {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.font = `500 ${Math.max(11, fs * 0.16)}px ${MONO}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('D I G I T A L   F A C T O R Y', w / 2, h / 2 + fs * 0.62);
        }, G[2] - G[1], { span, spanY });
      },
      target(i, t, u, o) {
        const g = gidx(G, i);
        const j = i - G[g];
        const arr = g === 0 ? pts : sub;
        const px = arr[j * 2], py = arr[j * 2 + 1];
        const d = ease(clamp01((u - 0.78) / 0.22));
        const ang = Math.atan2(py, px) + d * 1.2 * (R1[i] > 0.5 ? 1 : -1);
        const rad = Math.hypot(px, py) * (1 + d * (0.8 + R2[i] * 1.6));
        o.x = Math.cos(ang) * rad;
        o.y = Math.sin(ang) * rad - d * 0.1;
        o.k = d > 0 ? (R3[i] > 0.6 ? 1 : 0) : R3[i] > 0.88 ? 1 : 0;
      },
      drawFront(c, u, t, a, col) {
        const d = clamp01((u - 0.78) / 0.22);
        if (d > 0) {
          const [x, y] = P(0, 0);
          c.strokeStyle = rgba(col, (1 - d) * 0.7);
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(x, y, (0.2 + d * 2.2) * S, 0, TAU); c.stroke();
        }
      }
    };
  }

  const SCENES = [makeOrchestration(), makeMedia(), makeGrowth(), makeEthereum(), makePQAI()];
  const FINALE = makeFinale();
  const TOTAL = SCENES.length * SCENE_DUR + FINALE_DUR;

  // ==================================================================
  // ENGINE
  // ==================================================================
  let px, py, fx, fy, delay, swirl, kind;
  let glowSprite = null, glowKey = '';

  function initParticles() {
    N = window.innerWidth < 720 ? 1300 : 2600;
    px = new Float32Array(N); py = new Float32Array(N);
    fx = new Float32Array(N); fy = new Float32Array(N);
    delay = new Float32Array(N); swirl = new Float32Array(N);
    kind = new Uint8Array(N);
    R1 = new Float32Array(N); R2 = new Float32Array(N); R3 = new Float32Array(N); R4 = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      R1[i] = Math.random(); R2[i] = Math.random(); R3[i] = Math.random(); R4[i] = Math.random();
      const a = Math.random() * TAU, r = Math.pow(Math.random(), 0.5) * 1.6;
      px[i] = Math.cos(a) * r * 1.2; py[i] = Math.sin(a) * r * 0.8;
      delay[i] = Math.random() * 0.24;
      swirl[i] = (0.15 + Math.random() * 0.45) * (Math.random() > 0.5 ? 1 : -1);
    }
  }

  function getGlow(col) {
    const key = col.join(',');
    if (key === glowKey && glowSprite) return glowSprite;
    const s = document.createElement('canvas');
    s.width = s.height = 24;
    const g = s.getContext('2d');
    const grd = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    grd.addColorStop(0, rgba([Math.min(255, col[0] + 60), Math.min(255, col[1] + 60), Math.min(255, col[2] + 60)], 0.9));
    grd.addColorStop(0.35, rgba(col, 0.35));
    grd.addColorStop(1, rgba(col, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, 24, 24);
    glowSprite = s; glowKey = key;
    return s;
  }

  function resizeCanvas(cv, c) {
    cv.width = Math.floor(W * DPR);
    cv.height = Math.floor(H * DPR);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    resizeCanvas(bgCanvas, bg);
    resizeCanvas(pCanvas, pc);
    resizeCanvas(fgCanvas, fg);
    cx = W / 2;
    cy = H * (W < 720 ? 0.4 : 0.44);
    S = Math.min(W * 0.4, H * 0.27);
  }

  let stage = -1, stageStart = 0, elapsed = 0, finished = false;
  let prevColor = [96, 165, 250], curColor = [96, 165, 250];
  const out = { x: 0, y: 0, k: 0 };

  function swapText(el, text) {
    if (!el || el.textContent === text) return;
    el.classList.add('swap');
    setTimeout(() => { el.textContent = text; el.classList.remove('swap'); }, 180);
  }

  function enterStage(st) {
    fx.set(px); fy.set(py);
    prevColor = curColor.slice();
    stage = st;
    const isFinale = st === SCENES.length;
    stageStart = isFinale ? SCENES.length * SCENE_DUR : st * SCENE_DUR;
    const sc = isFinale ? FINALE : SCENES[st];
    if (isFinale) FINALE.prepare();
    if (idxEl) idxEl.textContent = isFinale ? 'Ready' : `0${st + 1} / 0${SCENES.length}`;
    swapText(nameEl, sc.name);
    swapText(capEl, sc.caption);
  }

  function finish() {
    if (finished) return;
    finished = true;
    loader.classList.add('done');
    document.body.classList.remove('is-loading');
    window.dispatchEvent(new Event('torsion:ready'));
    setTimeout(() => { loader.style.display = 'none'; }, 750);
  }

  function skip() {
    if (finished) return;
    const finaleStart = SCENES.length * SCENE_DUR;
    if (elapsed < finaleStart) elapsed = finaleStart;
    else finish();
  }
  skipBtn?.addEventListener('click', skip);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') skip(); });

  function frame(dt) {
    elapsed += dt;
    const st = elapsed < SCENES.length * SCENE_DUR ? Math.floor(elapsed / SCENE_DUR) : SCENES.length;
    if (st !== stage) enterStage(st);

    const isFinale = st === SCENES.length;
    const sc = isFinale ? FINALE : SCENES[st];
    const dur = isFinale ? FINALE_DUR : SCENE_DUR;
    const local = elapsed - stageStart;
    const u = clamp01(local / dur);
    const t = elapsed;

    const cb = ease(clamp01(local / MORPH));
    for (let k = 0; k < 3; k++) curColor[k] = Math.round(prevColor[k] + (sc.color[k] - prevColor[k]) * cb);
    const a = isFinale ? 1 : clamp01(local / 0.32) * (1 - clamp01((local - (dur - 0.22)) / 0.22));

    // Stage layer
    bg.fillStyle = '#02040a';
    bg.fillRect(0, 0, W, H);
    const glow = bg.createRadialGradient(cx, cy, 0, cx, cy, S * 2.6);
    glow.addColorStop(0, rgba(curColor, 0.12));
    glow.addColorStop(1, 'rgba(2,4,10,0)');
    bg.fillStyle = glow;
    bg.fillRect(0, 0, W, H);
    if (sc.drawBack && a > 0) sc.drawBack(bg, u, t, a, curColor);

    // Particle layer: fade previous frame for motion trails
    pc.globalCompositeOperation = 'destination-out';
    pc.fillStyle = `rgba(0,0,0,${local < MORPH + 0.25 ? 0.26 : 0.42})`;
    pc.fillRect(0, 0, W, H);
    pc.globalCompositeOperation = 'source-over';

    for (let i = 0; i < N; i++) {
      sc.target(i, t, u, out);
      const b = ease(clamp01((local - delay[i]) / MORPH));
      const dx = out.x - fx[i], dy = out.y - fy[i];
      const len = Math.hypot(dx, dy) + 1e-6;
      const sw = Math.sin(Math.PI * b) * swirl[i] * Math.min(len, 1.4);
      px[i] = fx[i] + dx * b - (dy / len) * sw + Math.sin(t * 2.1 + i * 1.7) * 0.0025;
      py[i] = fy[i] + dy * b + (dx / len) * sw + Math.cos(t * 1.9 + i * 2.3) * 0.0025;
      kind[i] = out.k || 0;
    }

    const fade = isFinale ? 1 - ease(clamp01((u - 0.84) / 0.16)) : 1;
    const mobile = W < 720;
    const r0 = mobile ? 1.3 : 1.5;
    const hi = [Math.min(255, curColor[0] + 110), Math.min(255, curColor[1] + 110), Math.min(255, curColor[2] + 110)];

    pc.fillStyle = rgba(curColor, 0.42 * fade);
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 2) continue;
      pc.fillRect(cx + px[i] * S - 0.6, cy + py[i] * S - 0.6, 1.2, 1.2);
    }
    pc.fillStyle = rgba(curColor, 0.92 * fade);
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 0) continue;
      pc.fillRect(cx + px[i] * S - r0 / 2, cy + py[i] * S - r0 / 2, r0, r0);
    }
    pc.fillStyle = rgba(hi, fade);
    const r1 = r0 + 0.6;
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 1) continue;
      pc.fillRect(cx + px[i] * S - r1 / 2, cy + py[i] * S - r1 / 2, r1, r1);
    }
    const sprite = getGlow(curColor);
    pc.globalCompositeOperation = 'lighter';
    pc.globalAlpha = 0.5 * fade;
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 1) continue;
      pc.drawImage(sprite, cx + px[i] * S - 6, cy + py[i] * S - 6, 12, 12);
    }
    pc.globalAlpha = 1;
    pc.globalCompositeOperation = 'source-over';

    // Foreground: labels, occluders, overlays
    fg.clearRect(0, 0, W, H);
    if (sc.drawFront && a > 0) sc.drawFront(fg, u, t, a, curColor);

    // HUD
    if (pctEl) pctEl.textContent = `${String(Math.min(100, Math.round((elapsed / TOTAL) * 100))).padStart(2, '0')}%`;
    segEls.forEach((el, k) => {
      const f = isFinale ? 1 : k < st ? 1 : k === st ? u : 0;
      el.style.transform = `scaleX(${f})`;
    });

    if (isFinale && u >= 1) finish();
  }

  resize();
  initParticles();
  SCENES.forEach((s) => s.prepare());
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    resize();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (stage === SCENES.length) FINALE.prepare(); }, 120);
  });

  let last = performance.now();
  function loop(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame((now) => { last = now; loop(now); });
})();
