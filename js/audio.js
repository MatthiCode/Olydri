// Musique et bruitages entièrement synthétisés (aucun fichier son).
const Sound = (() => {
  let ac, master, mus, timer, theme = null, step = 0, nextT = 0, on = true;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  // Motifs originaux : accords (basse + arpège) et mélodie, en numéros MIDI.
  const THEMES = {
    titre:    { bpm: 76, wave: 'triangle', ch: [[50,57,62,65],[46,53,58,62],[53,60,65,69],[48,55,60,64]], mel: [74,0,0,72,69,0,0,0,70,0,69,0,65,0,0,0,72,0,0,69,77,0,0,0,76,0,72,0,67,0,0,0] },
    ourlet:   { bpm: 104, wave: 'triangle', ch: [[55,59,62,67],[52,59,64,67],[48,55,60,64],[50,57,62,66]], mel: [71,0,74,0,79,0,78,74,76,0,0,74,71,0,0,0,72,0,76,0,79,0,76,72,74,0,69,0,66,0,0,0] },
    landes:   { bpm: 84, wave: 'sine', ch: [[45,52,57,60],[41,53,57,60],[50,57,62,65],[40,52,56,59]], mel: [76,0,0,0,72,0,71,0,69,0,0,72,0,0,0,0,74,0,77,0,0,0,76,0,71,0,0,68,0,0,0,0] },
    salines:  { bpm: 70, wave: 'sine', ch: [[49,56,61,64],[45,57,61,64],[52,59,64,68],[47,54,59,63]], mel: [80,0,0,0,0,0,76,0,73,0,0,0,0,0,0,0,75,0,76,0,0,0,71,0,78,0,0,0,75,0,0,0] },
    phare:    { bpm: 92, wave: 'triangle', ch: [[48,55,60,63],[44,56,60,63],[41,53,56,60],[43,55,59,62]], mel: [72,0,0,75,0,0,74,0,72,0,68,0,0,0,0,0,65,0,68,0,72,0,0,0,71,0,74,0,67,0,0,0] },
    combat:   { bpm: 138, wave: 'square', drum: 1, ch: [[45,57,60,64],[43,55,59,62],[41,53,57,60],[40,52,56,59]], mel: [69,0,72,76,0,74,72,0,71,0,67,0,74,0,71,0,69,72,0,77,0,76,72,0,71,0,68,71,76,0,0,0] },
    boss:     { bpm: 152, wave: 'sawtooth', drum: 1, ch: [[38,50,53,57],[41,53,56,60],[36,48,51,55],[37,49,52,57]], mel: [74,0,74,77,0,74,81,0,80,0,77,0,72,0,0,75,72,0,75,79,0,75,0,72,73,0,76,0,81,0,79,76] },
  };
  function note(f, t, d, v, wave, out) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = wave; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(t, d, v, freq) {
    const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = v;
    s.connect(f).connect(g).connect(master); s.start(t);
  }
  function tick() {
    if (!theme || !ac) return;
    const T = THEMES[theme], d = 60 / T.bpm / 2;
    if (nextT < ac.currentTime - 1) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.25) {
      const c = T.ch[(step >> 3) % 4], b = step % 8, m = T.mel[step % 32];
      if (b % 4 === 0) note(hz(c[0] - 0), nextT, d * 3.5, 0.13, 'triangle', mus);
      note(hz(c[1 + [0, 1, 2, 1][b % 4]]), nextT, d * 1.6, 0.045, 'sine', mus);
      // la mélodie se tait un cycle sur trois pour respirer
      if (m && (step >> 5) % 3 !== 2) note(hz(m), nextT, d * 2.6, T.wave === 'square' || T.wave === 'sawtooth' ? 0.028 : 0.07, T.wave, mus);
      if (T.drum) { if (b % 4 === 0) note(70, nextT, 0.12, 0.2, 'sine', mus); if (b % 4 === 2) noise(nextT, 0.08, 0.05, 2600); }
      step++; nextT += d;
    }
  }
  return {
    get on() { return on; },
    unlock() {
      try {
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)();
          master = ac.createGain(); master.gain.value = on ? 0.8 : 0; master.connect(ac.destination);
          mus = ac.createGain(); mus.gain.value = 0.7; mus.connect(master);
          timer = setInterval(tick, 80);
        }
        if (ac.state === 'suspended') ac.resume().catch(() => {});
      } catch (e) { /* pas de son disponible */ }
    },
    music(n) { if (theme !== n) { theme = n; step = 0; nextT = ac ? ac.currentTime + 0.1 : 0; } },
    toggle() { on = !on; if (master) master.gain.value = on ? 0.8 : 0; return on; },
    fx(k) {
      if (!ac || !on) return;
      const t = ac.currentTime, n = (f, a, d, v, w = 'triangle') => note(f, t + a, d, v, w, master);
      ({
        clic: () => n(660, 0, 0.07, 0.08),
        parle: () => n(330 + Math.random() * 120, 0, 0.05, 0.05, 'square'),
        coup: () => { noise(t, 0.12, 0.35, 900); n(150, 0, 0.12, 0.25, 'sine'); },
        combo: () => { noise(t, 0.25, 0.4, 500); n(98, 0, 0.3, 0.35, 'sine'); n(784, 0.05, 0.3, 0.12); n(1175, 0.1, 0.35, 0.1); },
        soin: () => [523, 659, 784].forEach((f, i) => n(f, i * 0.07, 0.25, 0.1)),
        ko: () => [330, 247, 165].forEach((f, i) => n(f, i * 0.09, 0.2, 0.14)),
        gain: () => [587, 740, 880, 1175].forEach((f, i) => n(f, i * 0.09, 0.3, 0.1)),
        cloche1: () => { n(523, 0, 1.4, 0.2, 'sine'); n(1318, 0, 0.6, 0.06, 'sine'); },
        cloche2: () => { n(349, 0, 1.6, 0.22, 'sine'); n(880, 0, 0.7, 0.06, 'sine'); },
        cloche3: () => { n(220, 0, 2, 0.26, 'sine'); n(554, 0, 0.9, 0.07, 'sine'); },
        rate: () => { n(196, 0, 0.2, 0.15, 'square'); n(185, 0.12, 0.3, 0.15, 'square'); },
      }[k] || (() => {}))();
    },
  };
})();
