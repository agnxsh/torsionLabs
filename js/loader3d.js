// Torsion Labs — Hyper 3D Boot Loader
// Three.js warp tunnel: domain HUD frames + wire polyhedra fly through a twisting torsion tunnel,
// assemble into a spinning double helix around a torus-knot core, then implode into a flash.

const loaderEl = document.getElementById('torsion-loader');

const $ = (id) => document.getElementById(id);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DOMAINS = [
  { code: 'RSCH', idx: '01', name: 'Deep Research & Eng', color: '#3b82f6', rgb: '59,130,246',
    lines: ['> spec.decompose(problem)', '> build --target=prod', '> ship v1.0 -> edge'] },
  { code: 'AGNT', idx: '02', name: 'AI Orchestration', color: '#22d3ee', rgb: '34,211,238',
    lines: ['> route(claude, gemini, local)', '> swarm.spawn(n=14)', '> evals.pass 99.1%'] },
  { code: 'MDIA', idx: '03', name: 'Voice & Video AI', color: '#a78bfa', rgb: '167,139,250',
    lines: ['> duplex.latency 148ms', '> diffusion @ 120fps', '> lipsync.lock()'] },
  { code: 'GRWT', idx: '04', name: 'Social & Strategy', color: '#f472b6', rgb: '244,114,182',
    lines: ['> hooks.optimize()', '> distribute(x, yt, ig)', '> 40+ assets / day'] },
  { code: 'ETH', idx: '05', name: 'Block Builder', color: '#f59e0b', rgb: '245,158,11',
    lines: ['> mempool.stream 412tx', '> bundle.pack -> 0.51 ETH', '> relay.submit(slot)'] },
  { code: 'PQAI', idx: '06', name: 'PQAI & Core Dev', color: '#10b981', rgb: '16,185,129',
    lines: ['> ml-dsa.verify 0.81ms', '> zk.prove(inference)', '> eip.draft(core)'] }
];

const STATUS = [
  'Booting deep research & engineering pipeline',
  'Mounting multi-model agent orchestration',
  'Calibrating duplex voice & neural video',
  'Spinning up social content engines',
  'Linking Ethereum block builder & relays',
  'Verifying PQAI proofs & core specs'
];

const GLYPHS = '█▓▒░<>/\\|=+*#ΞΣΔ01';
function scramble(el, text, dur = 420) {
  if (!el) return;
  const t0 = performance.now();
  el._scr = t0;
  const step = (now) => {
    if (el._scr !== t0) return;
    const k = Math.min(1, (now - t0) / dur);
    const n = Math.floor(k * text.length);
    let out = text.slice(0, n);
    for (let i = n; i < text.length; i++) out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = out;
    if (el.dataset && el.hasAttribute('data-text')) el.dataset.text = out;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

async function boot() {
  const pctEl = $('loader-pct');
  const statusEl = $('loader-status');
  const barEl = $('loader-bar-fill');
  const coordsEl = $('loader-coords');
  const telemEl = $('loader-telemetry');
  const hashEl = $('loader-hash');
  const flashEl = $('loader-flash');
  const titleEl = $('loader-title');
  const skipBtn = $('loader-skip');
  const chips = Array.from(document.querySelectorAll('.loader-chip'));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = reduce ? 1800 : 5600;

  let finished = false;
  let startTime = null;
  let boost = 0;
  let lastStep = -1;
  let scene = null;
  let rafId = 0;

  scramble(titleEl, 'Torsion Labs', 900);
  if (statusEl) statusEl.textContent = 'Linking render core...';

  function rawProgress(now) {
    if (startTime === null) return 0;
    return clamp01((now - startTime) / DURATION + boost);
  }

  function setHud(p) {
    const pct = Math.round(p * 100);
    if (pctEl) pctEl.textContent = `${String(pct).padStart(3, '0')}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    const step = Math.min(5, Math.floor(p * 6));
    chips.forEach((c, i) => {
      c.classList.toggle('ready', i < step || p >= 1);
      c.classList.toggle('active', i === step && p < 1);
    });
    if (step !== lastStep && p < 1) {
      lastStep = step;
      scramble(statusEl, `${STATUS[step]}...`, 380);
    }
  }

  function finish() {
    if (finished) return;
    finished = true;
    setHud(1);
    scramble(statusEl, 'Torsion Factory online', 300);
    flashEl?.classList.add('on');
    setTimeout(() => {
      loaderEl.classList.add('done');
      document.body.classList.remove('is-loading');
      window.dispatchEvent(new Event('torsion:ready'));
      setTimeout(() => {
        loaderEl.style.display = 'none';
        cancelAnimationFrame(rafId);
        scene?.dispose();
      }, 750);
    }, 260);
  }

  function requestSkip() {
    if (finished) return;
    const now = performance.now();
    const p = rawProgress(now);
    if (startTime === null || p >= 0.9) { finish(); return; }
    boost += 0.91 - p; // fast-forward straight into the implosion finale
  }
  skipBtn?.addEventListener('click', requestSkip);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') requestSkip(); });

  // Load Three.js + post-processing (with timeout so a slow CDN never stalls the site)
  let T = null;
  if (!reduce) {
    try {
      const mods = await Promise.race([
        Promise.all([
          import('three'),
          import('three/addons/postprocessing/EffectComposer.js'),
          import('three/addons/postprocessing/RenderPass.js'),
          import('three/addons/postprocessing/UnrealBloomPass.js'),
          import('three/addons/postprocessing/ShaderPass.js'),
          import('three/addons/shaders/RGBShiftShader.js'),
          import('three/addons/postprocessing/OutputPass.js')
        ]),
        sleep(5000).then(() => { throw new Error('three.js load timeout'); })
      ]);
      T = {
        THREE: mods[0],
        EffectComposer: mods[1].EffectComposer,
        RenderPass: mods[2].RenderPass,
        UnrealBloomPass: mods[3].UnrealBloomPass,
        ShaderPass: mods[4].ShaderPass,
        RGBShiftShader: mods[5].RGBShiftShader,
        OutputPass: mods[6].OutputPass
      };
      await Promise.race([document.fonts?.ready || Promise.resolve(), sleep(700)]);
      scene = buildScene(T);
    } catch (err) {
      console.warn('[torsion-loader] 3D scene unavailable, using HUD fallback:', err);
      loaderEl.classList.add('no-gl');
      scene = null;
    }
  } else {
    loaderEl.classList.add('no-gl');
  }

  if (finished) return;
  startTime = performance.now();
  let lastNow = startTime;
  let hudTick = 0;

  const loop = (now) => {
    if (finished && !scene) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const p = rawProgress(now);
    if (!finished) setHud(p);
    if (scene) scene.render(dt, finished ? 1 : p);

    if ((hudTick++ % 5) === 0 && scene) {
      const s = scene.stats();
      if (coordsEl) coordsEl.textContent = `X ${s.x.toFixed(3)}  Y ${s.y.toFixed(3)}  Z ${s.z.toFixed(3)}`;
      if (telemEl) telemEl.textContent = `Frames in flight ${String(s.count).padStart(3, '0')} · Warp ${s.warp.toFixed(1)}c`;
      if (hashEl) hashEl.textContent = `0x${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`;
    }

    if (!finished && p >= 1) finish();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}

function makePanelTexture(THREE, d, variant) {
  const W = 512, H = 320;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rgba = (a) => `rgba(${d.rgb},${a})`;

  g.fillStyle = 'rgba(6,14,36,0.92)';
  g.fillRect(0, 0, W, H);

  g.strokeStyle = rgba(0.1);
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }

  g.fillStyle = rgba(0.24);
  g.fillRect(0, 0, W, 46);

  g.strokeStyle = d.color;
  g.lineWidth = 4;
  g.strokeRect(2, 2, W - 4, H - 4);

  g.lineWidth = 9;
  const L = 34;
  [[4, 4, 1, 1], [W - 4, 4, -1, 1], [4, H - 4, 1, -1], [W - 4, H - 4, -1, -1]].forEach(([x, y, sx, sy]) => {
    g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke();
  });

  g.textBaseline = 'middle';
  g.font = '600 20px "IBM Plex Mono", monospace';
  g.fillStyle = '#ffffff';
  g.fillText(`${d.code} · ${d.idx}`, 18, 24);
  g.textAlign = 'right';
  g.fillStyle = d.color;
  g.fillText(variant ? '● ONLINE' : '◌ SYNCING', W - 18, 24);
  g.textAlign = 'left';

  g.font = '700 38px "Space Grotesk", sans-serif';
  g.fillStyle = '#ffffff';
  g.fillText(d.name, 18, 90);

  g.font = '500 19px "IBM Plex Mono", monospace';
  g.fillStyle = rgba(0.95);
  d.lines.forEach((l, i) => g.fillText(l, 18, 134 + i * 28));

  g.fillStyle = d.color;
  if (variant === 0) {
    for (let i = 0; i < 18; i++) {
      const h = 10 + Math.random() * 44;
      g.globalAlpha = 0.45 + Math.random() * 0.55;
      g.fillRect(18 + i * 14, H - 18 - h, 9, h);
    }
    g.globalAlpha = 1;
  } else {
    g.strokeStyle = d.color;
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= 260; x += 4) {
      const y = H - 44 + Math.sin(x * 0.08) * 16 * Math.sin(x * 0.013 + 1);
      if (x === 0) g.moveTo(18 + x, y); else g.lineTo(18 + x, y);
    }
    g.stroke();
  }

  g.strokeStyle = rgba(0.25);
  g.lineWidth = 6;
  g.beginPath(); g.arc(W - 70, H - 70, 40, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = d.color;
  g.beginPath(); g.arc(W - 70, H - 70, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.4 + Math.random() * 0.55)); g.stroke();
  g.font = '600 17px "IBM Plex Mono", monospace';
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.fillText(`${(80 + Math.random() * 19.9).toFixed(1)}%`, W - 70, H - 70);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildScene(T) {
  const { THREE } = T;
  const canvas = $('loader-canvas');
  const isMobile = window.innerWidth < 720;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x01030a, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x01030a, 0.026);

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 0, 12);

  const TUNNEL_LEN = 140;
  const ADD = THREE.AdditiveBlending;
  const domainCols = DOMAINS.map((d) => new THREE.Color(d.color));
  const disposables = [];
  const track = (x) => { disposables.push(x); return x; };

  // ---- Domain HUD frames (textured panels) ----
  const textures = [];
  DOMAINS.forEach((d) => { textures.push(track(makePanelTexture(THREE, d, 0))); textures.push(track(makePanelTexture(THREE, d, 1))); });
  const panelGeo = track(new THREE.PlaneGeometry(3.2, 2));
  const objects = [];

  function makeState(obj, kind, i, n, baseScale) {
    const isPanel = kind === 'panel';
    return {
      obj, kind, baseScale,
      theta: Math.random() * Math.PI * 2,
      radius: isPanel ? 3.4 + Math.random() * 7.5 : 2.5 + Math.random() * 12,
      z: -Math.random() * TUNNEL_LEN + 10,
      zMul: 0.7 + Math.random() * 0.7,
      rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      spin: new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.6),
      formA: isPanel ? (i / n) * Math.PI * 6 + (i % 2) * Math.PI : Math.random() * Math.PI * 2,
      formY: isPanel ? ((i / n) - 0.5) * 13 : (Math.random() - 0.5) * 16,
      formR: isPanel ? 6.6 + (i % 3) * 0.5 : 10 + Math.random() * 4,
      baseOpacity: isPanel ? 0.92 : 0.8
    };
  }

  const PANELS = isMobile ? 42 : 90;
  for (let i = 0; i < PANELS; i++) {
    const mat = track(new THREE.MeshBasicMaterial({
      map: textures[i % textures.length], transparent: true, opacity: 0, side: THREE.DoubleSide, blending: ADD, depthWrite: false
    }));
    const mesh = new THREE.Mesh(panelGeo, mat);
    scene.add(mesh);
    objects.push(makeState(mesh, 'panel', i, PANELS, 0.6 + Math.random() * 1.0));
  }

  // ---- Wireframe polyhedra / empty frames ----
  const wireGeos = [
    track(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 1.5, 1.5))),
    track(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.2))),
    track(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.1, 0))),
    track(new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.2, 2))),
    track(new THREE.EdgesGeometry(new THREE.TetrahedronGeometry(1.3)))
  ];
  const WIRES = isMobile ? 26 : 70;
  for (let i = 0; i < WIRES; i++) {
    const mat = track(new THREE.LineBasicMaterial({ color: domainCols[i % 6], transparent: true, opacity: 0, blending: ADD, depthWrite: false }));
    const ls = new THREE.LineSegments(wireGeos[i % wireGeos.length], mat);
    scene.add(ls);
    objects.push(makeState(ls, 'wire', i, WIRES, 0.5 + Math.random() * 1.4));
  }

  // ---- Torsion core: twin torus knots + icosahedral heart ----
  const knotGroup = new THREE.Group();
  const knotMat = track(new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.55, blending: ADD, depthWrite: false }));
  const knot = new THREE.Mesh(track(new THREE.TorusKnotGeometry(2.1, 0.55, isMobile ? 160 : 260, isMobile ? 12 : 20, 2, 3)), knotMat);
  const knot2Mat = track(new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.4, blending: ADD, depthWrite: false }));
  const knot2 = new THREE.Mesh(track(new THREE.TorusKnotGeometry(1.35, 0.16, 220, 8, 3, 5)), knot2Mat);
  const coreMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.9, blending: ADD, depthWrite: false }));
  const core = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.7, 1)), coreMat);
  knotGroup.add(knot, knot2, core);
  knotGroup.scale.setScalar(0.001);
  scene.add(knotGroup);

  // ---- Stargate rings (circles + hexagons) ----
  const rings = [];
  const ringGeoCircle = track(new THREE.TorusGeometry(7, 0.04, 6, 120));
  const ringGeoHex = track(new THREE.TorusGeometry(7.5, 0.05, 4, 6));
  for (let i = 0; i < 12; i++) {
    const mat = track(new THREE.MeshBasicMaterial({ color: domainCols[i % 6], transparent: true, opacity: 0, blending: ADD, depthWrite: false }));
    const mesh = new THREE.Mesh(i % 2 ? ringGeoHex : ringGeoCircle, mat);
    scene.add(mesh);
    rings.push({ mesh, z: -i * (TUNNEL_LEN / 12) - 4, spin: (Math.random() - 0.5) * 1.6 });
  }

  // ---- Hyperspace streaks ----
  const SN = isMobile ? 500 : 1300;
  const sPos = new Float32Array(SN * 6);
  const sCol = new Float32Array(SN * 6);
  const sData = [];
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#93c5fd'), new THREE.Color('#3b82f6'), new THREE.Color('#a78bfa'), new THREE.Color('#22d3ee')];
  for (let i = 0; i < SN; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.5 + Math.pow(Math.random(), 0.6) * 24;
    sData.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * TUNNEL_LEN + 10, v: 0.7 + Math.random() * 0.8 });
    const col = palette[(Math.random() * palette.length) | 0];
    sCol.set([col.r, col.g, col.b, 0, 0, 0], i * 6);
  }
  const sGeo = track(new THREE.BufferGeometry());
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const streakMat = track(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, blending: ADD, depthWrite: false }));
  const streaks = new THREE.LineSegments(sGeo, streakMat);
  scene.add(streaks);

  // ---- Post-processing: bloom + chromatic RGB shift ----
  const composer = new T.EffectComposer(renderer);
  composer.addPass(new T.RenderPass(scene, camera));
  const bloomRes = isMobile ? new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2) : new THREE.Vector2(window.innerWidth, window.innerHeight);
  const bloom = new T.UnrealBloomPass(bloomRes, 1.1, 0.55, 0.06);
  composer.addPass(bloom);
  const rgb = new T.ShaderPass(T.RGBShiftShader);
  rgb.uniforms.amount.value = 0.0015;
  composer.addPass(rgb);
  composer.addPass(new T.OutputPass());

  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  let tmx = 0, tmy = 0, mx = 0, my = 0;
  function onPointer(e) {
    tmx = (e.clientX / window.innerWidth - 0.5) * 2;
    tmy = (e.clientY / window.innerHeight - 0.5) * 2;
  }
  window.addEventListener('pointermove', onPointer);

  const tunnelPos = new THREE.Vector3();
  const formPos = new THREE.Vector3();
  const tunnelQ = new THREE.Quaternion();
  const dummy = new THREE.Object3D();
  const tmpCol = new THREE.Color();
  let t = 0, roll = 0, lastWarp = 0;

  function render(dt, p) {
    t += dt;
    const warp = smooth(0.2, 0.4, p) * (1 - smooth(0.64, 0.78, p));
    const form = smooth(0.68, 0.88, p);
    const formE = easeInOut(form);
    const fin = smooth(0.92, 1.0, p);
    const fadeIn = smooth(0, 0.1, p);
    const speed = 5 + warp * 90;
    lastWarp = warp;
    roll += dt * (0.25 + warp * 2.4);

    // Frames & polyhedra
    for (const o of objects) {
      o.z += speed * dt * o.zMul * (1 - form);
      if (form < 0.02 && o.z > 16) o.z -= TUNNEL_LEN;
      const ang = o.theta + t * 0.3 + o.z * 0.04 * (1 + warp * 1.6);
      tunnelPos.set(Math.cos(ang) * o.radius, Math.sin(ang) * o.radius, o.z);

      const spinBoost = 1 + warp * 4 + fin * 6;
      o.rot.x += o.spin.x * dt * spinBoost;
      o.rot.y += o.spin.y * dt * spinBoost;
      o.rot.z += o.spin.z * dt * (1 + warp * 2);
      tunnelQ.setFromEuler(o.rot);

      if (form > 0) {
        const a = o.formA + t * (0.55 + fin * 7);
        const R = o.formR * (1 - fin * 0.97);
        formPos.set(Math.cos(a) * R, o.formY * (1 - fin), Math.sin(a) * R);
        dummy.position.copy(formPos);
        dummy.lookAt(0, formPos.y, 0);
        if (o.kind === 'panel') dummy.rotateY(Math.PI);
        else dummy.quaternion.multiply(tunnelQ);
        o.obj.position.lerpVectors(tunnelPos, formPos, formE);
        o.obj.quaternion.slerpQuaternions(tunnelQ, dummy.quaternion, formE);
      } else {
        o.obj.position.copy(tunnelPos);
        o.obj.quaternion.copy(tunnelQ);
      }

      const sc = o.baseScale * (1 - fin * 0.92) * (o.kind === 'panel' ? 1 + warp * 0.3 : 1 + warp * 0.6);
      o.obj.scale.setScalar(Math.max(0.001, sc));
      o.obj.material.opacity = o.baseOpacity * fadeIn;
    }

    // Torsion core
    const ks = easeOutBack(clamp01(p / 0.24)) * (1 + warp * 0.3) * (1 + fin * 3.2);
    knotGroup.scale.setScalar(Math.max(0.001, ks));
    knot.rotation.x += dt * (0.5 + warp * 3 + fin * 8);
    knot.rotation.y += dt * (0.8 + warp * 2);
    knot2.rotation.x -= dt * (0.9 + warp * 4);
    knot2.rotation.z += dt * (1.2 + fin * 6);
    core.rotation.y += dt * 2.2;
    core.rotation.z -= dt * 1.4;
    const fi = Math.min(5.999, p * 6);
    const ci = Math.floor(fi);
    tmpCol.copy(domainCols[ci]).lerp(domainCols[Math.min(5, ci + 1)], fi - ci);
    knotMat.color.copy(tmpCol);
    knot2Mat.color.copy(domainCols[(ci + 2) % 6]);
    knotMat.opacity = 0.5 + fin * 0.45;

    // Stargate rings
    for (const r of rings) {
      r.z += speed * dt * 1.15 * (1 - form);
      if (r.z > 14) r.z -= TUNNEL_LEN;
      r.mesh.position.z = r.z;
      r.mesh.rotation.z += dt * r.spin * (1 + warp * 3);
      r.mesh.scale.setScalar(1 + warp * 0.35);
      r.mesh.material.opacity = (0.12 + warp * 0.8) * (1 - form) * fadeIn;
    }

    // Hyperspace streaks
    const len = 0.35 + warp * 10;
    for (let i = 0; i < SN; i++) {
      const d = sData[i];
      d.z += speed * dt * 1.4 * d.v * (1 - form * 0.85);
      if (d.z > 14) d.z -= TUNNEL_LEN;
      const k = i * 6;
      sPos[k] = d.x; sPos[k + 1] = d.y; sPos[k + 2] = d.z;
      sPos[k + 3] = d.x; sPos[k + 4] = d.y; sPos[k + 5] = d.z - len * d.v;
    }
    sGeo.attributes.position.needsUpdate = true;
    streakMat.opacity = (0.3 + warp * 0.7) * fadeIn;

    // Camera: drift, mouse parallax, warp shake, torsion roll, FOV punch
    mx += (tmx - mx) * 0.05;
    my += (tmy - my) * 0.05;
    const shake = warp * 0.07 + fin * 0.12;
    camera.position.set(
      mx * 1.6 + Math.sin(t * 0.7) * 0.7 * (1 - form) + (Math.random() - 0.5) * shake,
      -my * 1.1 + Math.cos(t * 0.5) * 0.45 * (1 - form) + (Math.random() - 0.5) * shake,
      12 + form * 2 - fin * 5
    );
    camera.lookAt(0, 0, 0);
    camera.rotateZ(roll * (1 - form * 0.5) + form * Math.sin(t * 0.6) * 0.25);
    camera.fov = 62 + warp * 40 - fin * 12;
    camera.updateProjectionMatrix();

    bloom.strength = 1.0 + warp * 0.9 + fin * 2.6;
    rgb.uniforms.amount.value = 0.0012 + warp * 0.006 + fin * 0.012;
    rgb.uniforms.angle.value = roll;

    composer.render();
  }

  function stats() {
    return { x: camera.position.x, y: camera.position.y, z: camera.position.z, count: objects.length, warp: lastWarp * 9.9 };
  }

  function dispose() {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointer);
    disposables.forEach((d) => d.dispose?.());
    composer.dispose?.();
    renderer.dispose();
    renderer.forceContextLoss?.();
  }

  return { render, stats, dispose };
}

// Kick off after all module-level helpers are initialized
if (loaderEl) boot();
