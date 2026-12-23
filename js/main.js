// Main UI Controller: Boot Loader, Cursor, Magnetic Buttons, Spotlights, Scroll Reveal, Terminal & Modals
(function () {
  // 0. High-Tech Domain Boot Loader
  function initBootLoader() {
    const loader = document.getElementById('torsion-loader');
    const skipBtn = document.getElementById('loader-skip');
    const pctEl = document.getElementById('loader-pct');
    const statusEl = document.getElementById('loader-status');
    const barFill = document.getElementById('loader-bar-fill');
    const ringProgress = document.getElementById('loader-ring-progress');
    const domainEls = Array.from(document.querySelectorAll('.loader-domain'));

    if (!loader) {
      document.body.classList.remove('is-loading');
      return;
    }

    const circumference = 2 * Math.PI * 58;
    const DURATION_MS = 2600;
    const STEP_MESSAGES = [
      'Booting deep research & app engineering pipeline...',
      'Mounting multi-model AI orchestration & agent router...',
      'Calibrating duplex voice & neural video synthesis...',
      'Syncing social content engines & digital strategy...',
      'Connecting Ethereum MEV block builder & orderflow...',
      'Verifying PQAI post-quantum proofs & core specs...'
    ];
    const DONE_LABELS = ['ONLINE', 'ONLINE', 'ONLINE', 'ONLINE', 'ONLINE', 'LOCKED'];

    let finished = false;
    let rafId = null;
    const startTime = performance.now();

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function finishLoader() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);

      domainEls.forEach((el, i) => {
        el.classList.remove('active');
        el.classList.add('ready');
        const st = el.querySelector('.domain-state');
        if (st) st.textContent = DONE_LABELS[i] || 'ONLINE';
      });
      if (pctEl) pctEl.textContent = '100%';
      if (barFill) barFill.style.width = '100%';
      if (ringProgress) ringProgress.style.strokeDashoffset = '0';
      if (statusEl) statusEl.textContent = 'Torsion Factory Online';

      setTimeout(() => {
        loader.classList.add('done');
        document.body.classList.remove('is-loading');
        setTimeout(() => {
          loader.style.display = 'none';
        }, 600);
      }, 280);
    }

    function onEscSkip(e) {
      if (e.key === 'Escape' && !finished) {
        finishLoader();
        window.removeEventListener('keydown', onEscSkip);
      }
    }

    skipBtn?.addEventListener('click', () => {
      finishLoader();
      window.removeEventListener('keydown', onEscSkip);
    });
    window.addEventListener('keydown', onEscSkip);

    function tick(now) {
      if (finished) return;
      const raw = Math.min(1, (now - startTime) / DURATION_MS);
      const eased = easeInOutCubic(raw);
      const pct = Math.min(100, Math.round(eased * 100));

      if (pctEl) pctEl.textContent = `${String(pct).padStart(2, '0')}%`;
      if (barFill) barFill.style.width = `${pct}%`;
      if (ringProgress) ringProgress.style.strokeDashoffset = `${circumference * (1 - eased)}`;

      const activeIdx = Math.min(domainEls.length - 1, Math.floor(raw * domainEls.length));
      domainEls.forEach((el, idx) => {
        const st = el.querySelector('.domain-state');
        if (idx < activeIdx) {
          el.classList.remove('active');
          el.classList.add('ready');
          if (st) st.textContent = DONE_LABELS[idx] || 'ONLINE';
        } else if (idx === activeIdx) {
          el.classList.add('active');
          el.classList.remove('ready');
          if (st) st.textContent = 'SYNCING';
        } else {
          el.classList.remove('active', 'ready');
          if (st) st.textContent = 'STANDBY';
        }
      });

      if (statusEl && STEP_MESSAGES[activeIdx]) {
        statusEl.textContent = STEP_MESSAGES[activeIdx];
      }

      if (raw >= 1) {
        finishLoader();
        window.removeEventListener('keydown', onEscSkip);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  initBootLoader();

  // 1. Custom Precision Cursor & Magnetic Elements
  const ring = document.getElementById('cursor-ring');
  const dot = document.getElementById('cursor-dot');
  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let tx = cx, ty = cy;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    if (dot) {
      dot.style.left = `${tx}px`;
      dot.style.top = `${ty}px`;
    }
  });

  function animateCursor() {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    if (ring) {
      ring.style.left = `${cx}px`;
      ring.style.top = `${cy}px`;
    }
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, input, select, textarea').forEach((el) => {
    el.addEventListener('mouseenter', () => ring?.classList.add('active'));
    el.addEventListener('mouseleave', () => ring?.classList.remove('active'));
  });

  document.querySelectorAll('.magnetic').forEach((el) => {
    const strength = Number(el.dataset.strength || 16);
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.transform = `translate(${dx * strength * 0.35}px, ${dy * strength * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });

  // 2. Spotlight Hover on Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 3. Scroll Reveal Observer
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // 4. Hero Torsion Field Mode Switcher, Scroll-Spy Color Shifts & Live Ticker
  const fieldPills = document.querySelectorAll('.field-pill');
  const navLinks = document.querySelectorAll('.nav-link');

  const SECTION_THEMES = {
    hero:               { color: 'cyan',    twist: 1.2, dark: '#3b82f6', light: '#1d4ed8', mode: 'orchestrate' },
    factory:            { color: 'emerald', twist: 1.6, dark: '#10b981', light: '#047857', mode: 'factory' },
    orchestration:      { color: 'cyan',    twist: 1.4, dark: '#3b82f6', light: '#1d4ed8', mode: 'orchestrate' },
    'media-ai':         { color: 'violet',  twist: 2.0, dark: '#8b5cf6', light: '#6d28d9', mode: 'media' },
    ethereum:           { color: 'amber',   twist: 2.6, dark: '#f59e0b', light: '#b45309', mode: 'ethereum' },
    'terminal-section': { color: 'cyan',    twist: 1.2, dark: '#3b82f6', light: '#1d4ed8', mode: 'orchestrate' }
  };

  let activeSectionId = 'hero';

  function applyTheme(themeKey) {
    const t = SECTION_THEMES[themeKey];
    if (!t) return;
    activeSectionId = themeKey;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    window.TorsionField?.setMode(t.color, t.twist);
    document.documentElement.style.setProperty('--cyan', isLight ? t.light : t.dark);

    fieldPills.forEach((p) => p.classList.toggle('active', p.dataset.mode === t.mode));
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${themeKey}`);
    });
  }

  fieldPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      fieldPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      window.TorsionField?.setMode(pill.dataset.color, Number(pill.dataset.twist));
      if (pill.dataset.target) {
        document.querySelector(pill.dataset.target)?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        applyTheme(entry.target.id);
      }
    });
  }, { rootMargin: '-35% 0px -35% 0px', threshold: 0.05 });

  Object.keys(SECTION_THEMES).forEach((id) => {
    const sec = document.getElementById(id);
    if (sec) sectionObserver.observe(sec);
  });

  // 4b. Slow, Soothing Multilingual "Entropy" Swivel (Default Auto-Animate)
  const entropyWordEl = document.getElementById('entropy-word');
  if (entropyWordEl) {
    const ENTROPY_WORDS = [
      'entropy',      // English
      'एन्ट्रॉपी',     // Hindi
      'এন্ট্রপি',      // Bengali
      'என்ட்ரோபி',    // Tamil
      'ఎంట్రోపీ',      // Telugu
      'ಎಂಟ್ರೋಪಿ',     // Kannada
      'എൻട്രോപ്പി',    // Malayalam
      'エントロピー',   // Japanese
      '엔트로피',      // Korean
      'الإنتروبيا',    // Arabic
      'энтропию',     // Russian
      'entropie',     // French / German
      'εντροπία'      // Greek
    ];
    let entIdx = 0;

    function swapEntropyWord(nextWord) {
      entropyWordEl.classList.add('swivel-out');
      setTimeout(() => {
        entropyWordEl.textContent = nextWord;
        entropyWordEl.classList.remove('swivel-out');
        entropyWordEl.classList.add('swivel-in');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            entropyWordEl.classList.remove('swivel-in');
          });
        });
      }, 480);
    }

    setInterval(() => {
      entIdx = (entIdx + 1) % ENTROPY_WORDS.length;
      swapEntropyWord(ENTROPY_WORDS[entIdx]);
    }, 2600);
  }

  const tickerEl = document.getElementById('core-ticker');
  const TICKER_MESSAGES = [
    '> [agent-swarm] routing 12 multimodal pipelines across 4 clusters...',
    '> [video-ai] 48kHz duplex voice + lip-sync rendering @ 120fps...',
    '> [eth-builder] simulated 412 private bundles in 11.2ms...',
    '> [pqai-core] lattice-based post-quantum signature verified (0.84ms)...',
    '> [factory] incubated SaaS + AI social engine shipped in 9 days...'
  ];
  let tickerIdx = 0;
  setInterval(() => {
    tickerIdx = (tickerIdx + 1) % TICKER_MESSAGES.length;
    if (tickerEl) tickerEl.textContent = TICKER_MESSAGES[tickerIdx];
  }, 3600);

  // 5. Light / Dark / System Theme Switcher
  const themeBtns = document.querySelectorAll('.theme-btn');
  const systemDarkMq = window.matchMedia('(prefers-color-scheme: dark)');

  function resolveTheme(choice) {
    if (choice === 'light' || choice === 'dark') return choice;
    return systemDarkMq.matches ? 'dark' : 'light';
  }

  function applyThemeChoice(choice) {
    const resolved = resolveTheme(choice);
    document.documentElement.setAttribute('data-theme', resolved);
    window.TorsionField?.setTheme(resolved);
    applyTheme(activeSectionId);
    themeBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === choice);
    });
    try { localStorage.setItem('torsion-theme', choice); } catch (_) {}
  }

  const savedThemeChoice = (() => {
    try { return localStorage.getItem('torsion-theme') || 'system'; } catch (_) { return 'system'; }
  })();
  applyThemeChoice(savedThemeChoice);

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyThemeChoice(btn.dataset.themeChoice));
  });

  systemDarkMq.addEventListener('change', () => {
    const current = (() => {
      try { return localStorage.getItem('torsion-theme') || 'system'; } catch (_) { return 'system'; }
    })();
    if (current === 'system') applyThemeChoice('system');
  });

  // 6. Interactive Torsion Terminal
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');
  const termOut = document.getElementById('terminal-output');
  const termClear = document.getElementById('terminal-clear');

  function printTerm(html, cls = '') {
    if (!termOut) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.innerHTML = html;
    termOut.appendChild(div);
    termOut.scrollTop = termOut.scrollHeight;
  }

  const COMMANDS = {
    help: () => [
      '<span class="term-accent">Available Modules:</span>',
      '  <span class="term-cmd">services</span>  — Full Digital Factory capabilities',
      '  <span class="term-cmd">agents</span>    — AI Model Orchestration & Autonomous Swarms',
      '  <span class="term-cmd">media</span>     — Conversational Voice, Video AI & Social Strategy',
      '  <span class="term-cmd">eth</span>       — Ethereum Block Builder & Core Development',
      '  <span class="term-cmd">pqai</span>      — Post-Quantum AI Cryptography R&D',
      '  <span class="term-cmd">incubate &lt;idea&gt;</span> — Generate an instant factory blueprint'
    ],
    services: () => [
      '<span class="term-accent">TORSION LABS // DIGITAL FACTORY:</span>',
      '• Deep Research -> Production Engineering & App Building',
      '• AI Model Orchestration, Agent Swarms & Eval Harnesses',
      '• Conversational Voice AI, Video AI Models & Social Content Engines',
      '• Ethereum Block Builder, PQAI & Ethereum Core Contributions'
    ],
    agents: () => [
      '<span class="term-accent">AI ORCHESTRATION:</span> Multi-model routing (latency/cost/reasoning), tool-use loops, memory graphs, and deterministic evals.'
    ],
    media: () => [
      '<span class="term-accent">MEDIA & STRATEGY:</span> Sub-200ms duplex voice AI, generative video pipelines, and high-velocity social distribution.'
    ],
    eth: () => [
      '<span class="term-accent">ETHEREUM INFRA:</span> High-throughput MEV block builder, private orderflow relays, and execution/consensus core R&D.'
    ],
    pqai: () => [
      '<span class="term-accent">PQAI:</span> Post-quantum lattice signatures & verifiable AI inference proofs hardening Ethereum and autonomous agents.'
    ]
  };

  termForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = termInput.value.trim();
    if (!raw) return;
    printTerm(`<span class="term-prompt">torsion@labs:~$</span> ${raw}`);
    termInput.value = '';

    const lower = raw.toLowerCase();
    if (lower.startsWith('incubate ')) {
      const idea = raw.slice(9).trim();
      printTerm(`<span class="term-accent">[BLUEPRINT GENERATED]</span> Concept: <strong>${idea}</strong>`);
      printTerm('  1. Research & Spec: Decompose into verifiable milestones (48h)');
      printTerm('  2. Engineering & AI: Spin up orchestrated agent + app stack');
      printTerm('  3. Distribution: Launch conversational/video AI social engine');
      return;
    }

    const fn = COMMANDS[lower];
    if (fn) {
      fn().forEach((line) => printTerm(line));
    } else {
      printTerm(`Unknown command: "${raw}". Type <span class="term-cmd">help</span>.`, 'muted');
    }
  });

  termClear?.addEventListener('click', () => {
    if (termOut) termOut.innerHTML = '';
  });

  // 7. Command Palette (Cmd/Ctrl + K)
  const cmdModal = document.getElementById('cmd-modal');
  const cmdTrigger = document.getElementById('cmd-trigger');
  const cmdClose = document.getElementById('cmd-close');
  const cmdSearch = document.getElementById('cmd-search');
  const cmdList = document.getElementById('cmd-list');

  const PALETTE_ACTIONS = [
    { name: 'Jump: 01 Digital Factory', hint: '#factory', run: () => location.hash = '#factory' },
    { name: 'Jump: 02 AI Model Orchestration Lab', hint: '#orchestration', run: () => location.hash = '#orchestration' },
    { name: 'Jump: 03 Conversational & Video AI', hint: '#media-ai', run: () => location.hash = '#media-ai' },
    { name: 'Jump: 04 Ethereum Block Builder & PQAI', hint: '#ethereum', run: () => location.hash = '#ethereum' },
    { name: 'Jump: 05 Torsion Console', hint: '#terminal-section', run: () => location.hash = '#terminal-section' },
    { name: 'Field Mode: AI Orchestration (Cyan)', hint: 'Shader', run: () => window.TorsionField?.setMode('cyan', 1.2) },
    { name: 'Field Mode: Video & Voice AI (Violet)', hint: 'Shader', run: () => window.TorsionField?.setMode('violet', 2.0) },
    { name: 'Field Mode: ETH & PQAI (Amber)', hint: 'Shader', run: () => window.TorsionField?.setMode('amber', 2.8) },
    { name: 'Open: Incubate a Problem Brief', hint: 'Modal', run: () => openIncubate() }
  ];

  function renderCmdList(filter = '') {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    PALETTE_ACTIONS
      .filter((a) => a.name.toLowerCase().includes(filter.toLowerCase()))
      .forEach((a) => {
        const btn = document.createElement('button');
        btn.className = 'cmd-item';
        btn.type = 'button';
        btn.innerHTML = `<span>${a.name}</span><span>${a.hint}</span>`;
        btn.addEventListener('click', () => {
          a.run();
          cmdModal?.classList.add('hidden');
        });
        cmdList.appendChild(btn);
      });
  }

  function openCmd() {
    cmdModal?.classList.remove('hidden');
    renderCmdList();
    setTimeout(() => cmdSearch?.focus(), 40);
  }

  cmdTrigger?.addEventListener('click', openCmd);
  cmdClose?.addEventListener('click', () => cmdModal?.classList.add('hidden'));
  cmdSearch?.addEventListener('input', (e) => renderCmdList(e.target.value));

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      cmdModal?.classList.add('hidden');
      incubateModal?.classList.add('hidden');
    }
  });

  // 8. Incubate Modal & Blueprint Generator
  const incubateModal = document.getElementById('incubate-modal');
  const openIncubateBtn = document.getElementById('open-incubate-modal');
  const footerIncubateBtn = document.getElementById('footer-incubate-btn');
  const closeIncubateBtn = document.getElementById('incubate-close');
  const incubateForm = document.getElementById('incubate-form');
  const incubateResult = document.getElementById('incubate-result');

  function openIncubate() {
    incubateModal?.classList.remove('hidden');
  }

  openIncubateBtn?.addEventListener('click', openIncubate);
  footerIncubateBtn?.addEventListener('click', openIncubate);
  closeIncubateBtn?.addEventListener('click', () => incubateModal?.classList.add('hidden'));

  incubateForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const org = document.getElementById('inc-org').value.trim();
    const domain = document.getElementById('inc-domain').value;
    const brief = document.getElementById('inc-brief').value.trim();
    if (!incubateResult) return;

    incubateResult.classList.remove('hidden');
    incubateResult.innerHTML = `
      <strong>TORSION FACTORY BLUEPRINT // ${org.toUpperCase()}</strong><br/>
      • <strong>Primary Track:</strong> ${domain}<br/>
      • <strong>Phase 01 (Deep Research):</strong> Architecture spec, threat/eval model & data pipeline.<br/>
      • <strong>Phase 02 (Engineering):</strong> Production build + orchestrated AI agents / protocol nodes.<br/>
      • <strong>Phase 03 (Distribution):</strong> Conversational & video AI assets + social growth engine.<br/>
      • <strong>Brief Hash:</strong> <code>0x${Math.random().toString(16).slice(2, 14)}</code> — Ready for Torsion Labs intake.
    `;
  });
})();
