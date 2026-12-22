// Generative Web Audio Engine (Optional, Muted by Default)
(function () {
  let ctx = null;
  let masterGain = null;
  let osc1 = null;
  let osc2 = null;
  let isPlaying = false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function startDrone() {
    if (!ensureContext()) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;
    filter.connect(masterGain);

    osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 55; // A1 sub

    osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 110.25; // slight detune harmonic

    const g1 = ctx.createGain();
    g1.gain.value = 0.35;
    const g2 = ctx.createGain();
    g2.gain.value = 0.12;

    osc1.connect(g1).connect(filter);
    osc2.connect(g2).connect(filter);
    osc1.start();
    osc2.start();

    masterGain.gain.setTargetAtTime(0.18, ctx.currentTime, 0.4);
    isPlaying = true;
  }

  function stopDrone() {
    if (!ctx || !masterGain) return;
    masterGain.gain.setTargetAtTime(0.0, ctx.currentTime, 0.25);
    setTimeout(() => {
      try { osc1?.stop(); osc2?.stop(); } catch (_) {}
      osc1 = null;
      osc2 = null;
      isPlaying = false;
    }, 350);
  }

  window.TorsionAudio = {
    toggle() {
      if (isPlaying) {
        stopDrone();
        return false;
      }
      startDrone();
      return true;
    },
    blip(freq = 640) {
      if (!isPlaying || !ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.1);
    }
  };
})();
