// Torsion Field WebGL2 Shader Engine + Canvas2D Fallback
(function () {
  const canvas = document.getElementById('torsion-canvas');
  if (!canvas) return;

  const state = {
    mouseX: 0.5,
    mouseY: 0.5,
    targetMouseX: 0.5,
    targetMouseY: 0.5,
    twist: 1.2,
    targetTwist: 1.2,
    scroll: 0,
    isLight: 0,
    targetIsLight: 0,
    colorA: [0.04, 0.32, 0.92],   // Rich Torsion Cobalt Blue
    colorB: [0.16, 0.56, 1.0],    // Luminous Azure
    targetColorA: [0.04, 0.32, 0.92],
    targetColorB: [0.16, 0.56, 1.0]
  };

  const PALETTES = {
    cyan:    { a: [0.04, 0.32, 0.92], b: [0.16, 0.56, 1.0] },
    violet:  { a: [0.24, 0.24, 0.86], b: [0.54, 0.34, 0.96] },
    amber:   { a: [0.08, 0.36, 0.88], b: [0.90, 0.54, 0.12] },
    emerald: { a: [0.04, 0.40, 0.88], b: [0.08, 0.70, 0.54] }
  };

  window.TorsionField = {
    setMode(colorKey, twistVal) {
      const pal = PALETTES[colorKey] || PALETTES.cyan;
      state.targetColorA = pal.a;
      state.targetColorB = pal.b;
      state.targetTwist = twistVal || 1.4;
    },
    setTheme(mode) {
      state.targetIsLight = mode === 'light' ? 1.0 : 0.0;
    }
  };

  window.addEventListener('pointermove', (e) => {
    state.targetMouseX = e.clientX / window.innerWidth;
    state.targetMouseY = 1.0 - e.clientY / window.innerHeight;
  });

  window.addEventListener('scroll', () => {
    state.scroll = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
  }, { passive: true });

  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });

  if (!gl) {
    initFallback2D();
    return;
  }

  const vsSource = `#version 300 es
    in vec2 a_pos;
    out vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const fsSource = `#version 300 es
    precision highp float;
    in vec2 v_uv;
    out vec4 outColor;

    uniform vec2 u_res;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform float u_twist;
    uniform float u_scroll;
    uniform float u_light;
    uniform vec3 u_colA;
    uniform vec3 u_colB;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.5;
      for (int i = 0; i < 4; i++) {
        v += amp * noise(p);
        p *= 2.03;
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
      vec2 m = (u_mouse - 0.5) * 1.4;

      float dist = length(uv - m * 0.35);
      float angle = atan(uv.y, uv.x);
      float r = length(uv);

      // Torsion warp
      float twist = u_twist * (1.2 - smoothstep(0.0, 1.3, r)) + u_scroll * 1.5;
      float s = sin(angle * 3.0 + r * 5.0 - u_time * 0.45 + twist);
      float c = cos(angle * 2.0 - r * 4.0 + u_time * 0.35);

      vec2 warped = uv + 0.24 * vec2(s, c) + 0.14 * (m - uv);
      float n1 = fbm(warped * 2.4 + vec2(u_time * 0.08, -u_time * 0.06));
      float n2 = fbm(warped * 4.2 - vec2(n1 * 1.5, u_time * 0.12));

      // Eclipse Halo Ring + Torsion Filaments (inspired by Torsion Labs logo)
      float ring = abs(sin((r * 9.0 - n1 * 4.0 - u_time * 0.5) * 1.5));
      float filament = pow(1.0 - smoothstep(0.0, 0.22, ring), 2.5);

      float haloDist = abs(r - 0.38);
      float halo = exp(-haloDist * 4.4) * 0.62;
      float innerVoid = smoothstep(0.08, 0.34, r);

      vec3 darkBase = vec3(0.012, 0.020, 0.048);
      vec3 lightBase = vec3(0.845, 0.890, 0.955);
      vec3 glow = mix(u_colA, u_colB, n2);
      float energy = halo * 0.72 + (n1 * 0.20 + filament * 0.30) * innerVoid;

      vec3 darkCol = darkBase + glow * energy * 0.82;
      vec3 lightTint = mix(u_colA, u_colB, n2) * 0.85 + vec3(0.10, 0.14, 0.20);
      float lightBlend = clamp(halo * 0.65 + filament * 0.34 + n1 * 0.22, 0.0, 0.62);
      vec3 lightCol = mix(lightBase, lightTint, lightBlend);
      vec3 col = mix(darkCol, lightCol, u_light);

      // Subtle mouse energy core
      float mGlow = exp(-dist * 4.2) * 0.14;
      col += mix(u_colB * mGlow, (u_colA - lightBase) * mGlow * 0.8, u_light);

      outColor = vec4(col, 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const locs = {
    res: gl.getUniformLocation(prog, 'u_res'),
    time: gl.getUniformLocation(prog, 'u_time'),
    mouse: gl.getUniformLocation(prog, 'u_mouse'),
    twist: gl.getUniformLocation(prog, 'u_twist'),
    scroll: gl.getUniformLocation(prog, 'u_scroll'),
    light: gl.getUniformLocation(prog, 'u_light'),
    colA: gl.getUniformLocation(prog, 'u_colA'),
    colB: gl.getUniformLocation(prog, 'u_colB')
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();

  const lerp = (a, b, t) => a + (b - a) * t;
  let start = performance.now();

  function frame(now) {
    const t = (now - start) * 0.001;
    state.mouseX = lerp(state.mouseX, state.targetMouseX, 0.06);
    state.mouseY = lerp(state.mouseY, state.targetMouseY, 0.06);
    state.twist = lerp(state.twist, state.targetTwist, 0.05);
    state.isLight = lerp(state.isLight, state.targetIsLight, 0.08);
    for (let i = 0; i < 3; i++) {
      state.colorA[i] = lerp(state.colorA[i], state.targetColorA[i], 0.05);
      state.colorB[i] = lerp(state.colorB[i], state.targetColorB[i], 0.05);
    }

    gl.uniform2f(locs.res, canvas.width, canvas.height);
    gl.uniform1f(locs.time, t);
    gl.uniform2f(locs.mouse, state.mouseX, state.mouseY);
    gl.uniform1f(locs.twist, state.twist);
    gl.uniform1f(locs.scroll, state.scroll);
    gl.uniform1f(locs.light, state.isLight);
    gl.uniform3fv(locs.colA, state.colorA);
    gl.uniform3fv(locs.colB, state.colorB);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function initFallback2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    function resize2D() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize2D);
    resize2D();
    let tick = 0;
    function draw2D() {
      tick += 0.015;
      const light = state.targetIsLight > 0.5;
      ctx.fillStyle = light ? '#dce5f2' : '#050914';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.5;
      for (let i = 0; i < 24; i++) {
        const r = 40 + i * 24;
        ctx.beginPath();
        ctx.strokeStyle = light
          ? (i % 2 === 0 ? 'rgba(29, 78, 216, 0.18)' : 'rgba(109, 40, 217, 0.14)')
          : (i % 2 === 0 ? 'rgba(43, 127, 255, 0.18)' : 'rgba(124, 92, 255, 0.14)');
        ctx.lineWidth = 1.4;
        ctx.ellipse(cx, cy, r, r * 0.62, tick + i * 0.14, 0, Math.PI * 2);
        ctx.stroke();
      }
      requestAnimationFrame(draw2D);
    }
    draw2D();
  }
})();
