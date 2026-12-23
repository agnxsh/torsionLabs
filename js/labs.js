// Interactive Labs: Agent Orchestration Graph, Media AI Waveforms, ETH Block Builder & PQAI
(function () {
  // ---------------------------------------------------------
  // 1. AI MODEL ORCHESTRATION SWARM GRAPH
  // ---------------------------------------------------------
  const graphCanvas = document.getElementById('agent-graph-canvas');
  const logsEl = document.getElementById('swarm-logs');
  const graphStatusEl = document.getElementById('graph-status');
  const throughputEl = document.getElementById('swarm-throughput');
  const spawnBtn = document.getElementById('spawn-task-btn');
  const presetBtns = document.querySelectorAll('.preset-btn');

  let activeTask = 'research-app';

  const TASK_SCRIPTS = {
    'research-app': [
      ['info', '[ingest] Deep research spec parsed -> 4 sub-problems'],
      ['info', '[router] Dispatching to Claude-Sonnet + Gemini-Pro + Local-Coder'],
      ['ok',   '[agent-arch] Schema, API & React/WebGL UI synthesized'],
      ['ok',   '[agent-qa] Deterministic evals passed (99.1% assertion score)'],
      ['ok',   '[ship] Production app & GTM landing deployed to edge']
    ],
    'video-campaign': [
      ['info', '[ingest] Brand brief -> 12 short-form video hooks & voiceovers'],
      ['info', '[voice-ai] 48kHz neural prosody synthesized (142ms latency)'],
      ['ok',   '[video-ai] Diffusion + lip-sync keyframes rendered @ 120fps'],
      ['info', '[strategy] Scheduling multi-channel distribution & A/B hooks'],
      ['ok',   '[ship] 12 assets queued across X, YouTube Shorts & Reels']
    ],
    'mev-block': [
      ['info', '[mempool] Streaming 412 pending txs + private searcher bundles'],
      ['info', '[sim-ev] Rust EVM parallel state simulation in 11.4ms'],
      ['warn', '[pqai-guard] Verifying lattice-based bundle attestations...'],
      ['ok',   '[builder] Optimal block constructed: 0.514 ETH builder bid'],
      ['ok',   '[relay] Submitted to Flashbots / UltraSound relay for slot']
    ],
    'pqai-audit': [
      ['info', '[pqai] Initializing post-quantum ML-DSA + ZK inference circuit'],
      ['info', '[core-dev] Checking Ethereum execution client state witness'],
      ['ok',   '[verifier] 256-bit quantum-resistant signature verified (0.81ms)'],
      ['ok',   '[ship] Attestation anchored to L1 verification contract']
    ]
  };

  function appendLog(type, text) {
    if (!logsEl) return;
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8);
    const div = document.createElement('div');
    div.className = 'log-entry';
    div.innerHTML = `<span class="ts">[${ts}]</span><span class="${type}">${text}</span>`;
    logsEl.appendChild(div);
    logsEl.scrollTop = logsEl.scrollHeight;
    while (logsEl.children.length > 24) logsEl.removeChild(logsEl.firstChild);
  }

  if (graphCanvas) {
    const ctx = graphCanvas.getContext('2d');
    const nodes = [
      { id: 'INGEST', x: 0.12, y: 0.5, col: '#00f0ff' },
      { id: 'ROUTER', x: 0.34, y: 0.5, col: '#38bdf8' },
      { id: 'AGENT_A', x: 0.58, y: 0.24, col: '#8b5cf6' },
      { id: 'AGENT_B', x: 0.58, y: 0.5, col: '#00f0ff' },
      { id: 'AGENT_C', x: 0.58, y: 0.76, col: '#f59e0b' },
      { id: 'VERIFY', x: 0.80, y: 0.5, col: '#10b981' },
      { id: 'SHIP', x: 0.92, y: 0.5, col: '#f3f5f8' }
    ];
    const edges = [
      [0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5], [5, 6]
    ];
    const packets = [];

    function resizeGraph() {
      const rect = graphCanvas.parentElement.getBoundingClientRect();
      graphCanvas.width = rect.width * Math.min(window.devicePixelRatio || 1, 2);
      graphCanvas.height = rect.height * Math.min(window.devicePixelRatio || 1, 2);
    }
    window.addEventListener('resize', resizeGraph);
    resizeGraph();

    function spawnPacket(edgeIdx) {
      packets.push({ edge: edgeIdx, t: 0, speed: 0.018 + Math.random() * 0.015 });
    }

    function drawGraph() {
      const w = graphCanvas.width;
      const h = graphCanvas.height;
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.clearRect(0, 0, w, h);

      // Edges
      edges.forEach(([a, b]) => {
        const na = nodes[a], nb = nodes[b];
        ctx.beginPath();
        ctx.moveTo(na.x * w, na.y * h);
        ctx.lineTo(nb.x * w, nb.y * h);
        ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.t += p.speed;
        if (p.t >= 1) {
          if (p.edge === 0) { spawnPacket(1); spawnPacket(2); spawnPacket(3); }
          else if (p.edge >= 1 && p.edge <= 3) { spawnPacket(p.edge + 3); }
          else if (p.edge >= 4 && p.edge <= 6) { spawnPacket(7); }
          packets.splice(i, 1);
          continue;
        }
        const [a, b] = edges[p.edge];
        const na = nodes[a], nb = nodes[b];
        const px = (na.x + (nb.x - na.x) * p.t) * w;
        const py = (na.y + (nb.y - na.y) * p.t) * h;

        const pktCol = isLight && (nb.id === 'SHIP' || nb.id === 'INGEST' || nb.id === 'AGENT_B')
          ? '#1d4ed8'
          : nb.col;
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = pktCol;
        ctx.shadowColor = pktCol;
        ctx.shadowBlur = isLight ? 6 : 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Nodes
      nodes.forEach((n) => {
        const nx = n.x * w;
        const ny = n.y * h;
        const strokeCol = isLight && n.id === 'SHIP'
          ? '#0f172a'
          : (isLight && (n.id === 'INGEST' || n.id === 'ROUTER' || n.id === 'AGENT_B') ? '#1d4ed8' : n.col);
        ctx.beginPath();
        ctx.arc(nx, ny, 14, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(248, 250, 255, 0.96)' : 'rgba(10, 14, 24, 0.92)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = strokeCol;
        ctx.stroke();

        ctx.fillStyle = isLight ? '#1e293b' : '#cbd5e1';
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(n.id, nx, ny + 28);
      });

      requestAnimationFrame(drawGraph);
    }
    drawGraph();

    function dispatchSwarm() {
      if (graphStatusEl) graphStatusEl.textContent = `Executing · ${activeTask}`;
      if (throughputEl) throughputEl.textContent = `${(180 + Math.random() * 140).toFixed(1)} tok/s`;

      spawnPacket(0);
      setTimeout(() => spawnPacket(0), 260);

      const lines = TASK_SCRIPTS[activeTask] || TASK_SCRIPTS['research-app'];
      lines.forEach(([type, msg], idx) => {
        setTimeout(() => {
          appendLog(type, msg);
          if (idx === lines.length - 1 && graphStatusEl) {
            graphStatusEl.textContent = `Complete · ${activeTask} shipped`;
          }
        }, idx * 420);
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        presetBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeTask = btn.dataset.task;
        dispatchSwarm();
      });
    });

    spawnBtn?.addEventListener('click', dispatchSwarm);
    appendLog('info', '[system] Torsion Orchestrator online. Click Dispatch Swarm.');
  }

  // ---------------------------------------------------------
  // 2. CONVERSATIONAL & VIDEO AI WAVEFORM STUDIO
  // ---------------------------------------------------------
  const waveCanvas = document.getElementById('media-wave-canvas');
  const mediaTabs = document.querySelectorAll('.media-tab');
  const mediaCopyEl = document.getElementById('media-copy');
  const mediaModeLabel = document.getElementById('media-mode-label');
  const mediaLatencyLabel = document.getElementById('media-latency-label');
  const mediaPulseBtn = document.getElementById('media-pulse-btn');
  const mediaBurstStatus = document.getElementById('media-burst-status');

  const MEDIA_MODES = {
    voice: {
      label: 'Mode: Conversational Voice AI',
      latency: 'Latency: 148ms',
      color: '#8b5cf6',
      title: 'Sub-200ms Duplex Voice & Reasoning Agents',
      desc: 'Custom-tuned acoustic + LLM pipelines with turn-taking prediction, barge-in handling, emotional prosody, and live tool execution across web, telephony, and apps.',
      chips: ['148ms E2E', '48kHz Neural Audio', 'Live Tool Calling']
    },
    video: {
      label: 'Mode: Video AI Models',
      latency: 'Throughput: 120 fps',
      color: '#2563eb',
      title: 'Generative Video & Neural Media Pipelines',
      desc: 'Temporal-consistent diffusion, real-time avatar & lip-sync synthesis, and programmatic post-production built for studios, creators, and autonomous campaigns.',
      chips: ['Temporal Lock', '4K Upscaling', 'Character Consistency']
    },
    strategy: {
      label: 'Mode: Social & Digital Strategy',
      latency: 'Velocity: 40+ assets/day',
      color: '#10b981',
      title: 'AI-Native Content Factory & Growth Strategy',
      desc: 'We turn deep tech into cultural gravity — automated trend intelligence, short-form video hooks, narrative positioning, and multi-platform distribution.',
      chips: ['Hook Optimization', 'Cross-Platform', 'Compound Distribution']
    }
  };

  let mediaColor = '#8b5cf6';
  let burstAmp = 0;

  if (waveCanvas) {
    const wctx = waveCanvas.getContext('2d');
    function resizeWave() {
      const rect = waveCanvas.parentElement.getBoundingClientRect();
      waveCanvas.width = rect.width * Math.min(window.devicePixelRatio || 1, 2);
      waveCanvas.height = rect.height * Math.min(window.devicePixelRatio || 1, 2);
    }
    window.addEventListener('resize', resizeWave);
    resizeWave();

    let phase = 0;
    function drawWave() {
      phase += 0.045;
      burstAmp *= 0.94;
      const w = waveCanvas.width;
      const h = waveCanvas.height;
      wctx.clearRect(0, 0, w, h);

      for (let layer = 0; layer < 3; layer++) {
        wctx.beginPath();
        const amp = (22 + layer * 10) + burstAmp * (32 + layer * 12);
        const freq = 0.012 + layer * 0.005;
        for (let x = 0; x <= w; x += 4) {
          const env = Math.sin((x / w) * Math.PI);
          const y = h * 0.5 + Math.sin(x * freq + phase + layer * 1.1) * amp * env;
          if (x === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.strokeStyle = mediaColor;
        wctx.globalAlpha = 0.85 - layer * 0.25;
        wctx.lineWidth = 2.2 - layer * 0.4;
        wctx.stroke();
      }
      wctx.globalAlpha = 1;
      requestAnimationFrame(drawWave);
    }
    drawWave();
  }

  mediaTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      mediaTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const m = MEDIA_MODES[tab.dataset.media];
      if (!m) return;
      mediaColor = m.color;
      burstAmp = 0.9;
      if (mediaModeLabel) mediaModeLabel.textContent = m.label;
      if (mediaLatencyLabel) mediaLatencyLabel.textContent = m.latency;
      if (mediaCopyEl) {
        mediaCopyEl.innerHTML = `
          <h3>${m.title}</h3>
          <p>${m.desc}</p>
          <div class="stat-chips mono">${m.chips.map((c) => `<span>${c}</span>`).join('')}</div>
        `;
      }
    });
  });

  mediaPulseBtn?.addEventListener('click', () => {
    burstAmp = 1.6;
    if (mediaBurstStatus) {
      mediaBurstStatus.textContent = `Synthesized batch #${Math.floor(1000 + Math.random() * 9000)} in 142ms`;
    }
  });

  // ---------------------------------------------------------
  // 3. ETHEREUM BLOCK BUILDER & PQAI SHIELD
  // ---------------------------------------------------------
  const blockStreamEl = document.getElementById('block-stream');
  const pqaiToggleBtn = document.getElementById('pqai-toggle');
  const ethBidEl = document.getElementById('eth-bid');
  const ethTxsEl = document.getElementById('eth-txs');
  const ethGasEl = document.getElementById('eth-gas');
  const hudBlockEl = document.getElementById('hud-block');

  let pqaiEnabled = true;
  let currentBlockNum = 21490812;

  pqaiToggleBtn?.addEventListener('click', () => {
    pqaiEnabled = !pqaiEnabled;
    pqaiToggleBtn.textContent = pqaiEnabled ? 'PQAI Shield: On' : 'PQAI Shield: Off';
    pqaiToggleBtn.classList.toggle('active', pqaiEnabled);
    pqaiToggleBtn.classList.toggle('off', !pqaiEnabled);
  });

  function randomHex(len) {
    let s = '0x';
    const chars = '0123456789abcdef';
    for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * 16)];
    return s;
  }

  function pushTxRow() {
    if (!blockStreamEl) return;
    const types = pqaiEnabled
      ? ['PQAI-SIG', 'MEV-BUNDLE', 'BLOB-4844', 'PQAI-ZK']
      : ['MEV-BUNDLE', 'DEX-ARB', 'BLOB-4844', 'L2-SETTLE'];
    const t = types[Math.floor(Math.random() * types.length)];
    const isPqai = t.startsWith('PQAI');
    const row = document.createElement('div');
    row.className = 'tx-row';
    row.innerHTML = `
      <span class="tx-type ${isPqai ? 'pqai' : ''}">${t}</span>
      <span class="tx-hash">${randomHex(16)}...${randomHex(4).slice(2)}</span>
      <span class="tx-val">${(Math.random() * 0.045 + 0.002).toFixed(4)} ETH</span>
      <span class="muted-note">${Math.floor(21 + Math.random() * 180)}k gas</span>
    `;
    blockStreamEl.prepend(row);
    while (blockStreamEl.children.length > 5) {
      blockStreamEl.removeChild(blockStreamEl.lastChild);
    }
  }

  for (let i = 0; i < 5; i++) pushTxRow();

  setInterval(() => {
    pushTxRow();
    if (Math.random() > 0.65) {
      currentBlockNum += 1;
      if (hudBlockEl) hudBlockEl.textContent = `ETH #${currentBlockNum.toLocaleString()}`;
      if (ethBidEl) ethBidEl.textContent = `${(0.35 + Math.random() * 0.42).toFixed(4)} ETH`;
      if (ethTxsEl) ethTxsEl.textContent = `${Math.floor(140 + Math.random() * 95)}`;
      if (ethGasEl) ethGasEl.textContent = `${(24 + Math.random() * 5.8).toFixed(1)}M / 30M`;
    }
  }, 1900);
})();
