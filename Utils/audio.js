let _ac = null;
const getAC = () => {
  if (!_ac) _ac = new (window.AudioContext || window.webkitAudioContext)();
  return _ac;
};
const tone = (freq, dur, type = "sine", vol = 0.15, delay = 0) => {
  try {
    const ac = getAC();
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + dur);
  } catch (_) {}
};
const sfx = {
  pop: (correct, combo = 0) => {
    if (correct) {
      const b = 380 + Math.min(combo, 8) * 55;
      tone(b, 0.11, "triangle", 0.22);
      tone(b * 1.26, 0.09, "sine", 0.16, 0.08);
      if (combo >= 3) tone(b * 1.6, 0.14, "sine", 0.13, 0.18);
      if (combo >= 6) {
        tone(b * 2, 0.12, "triangle", 0.12, 0.28);
        tone(b * 2.5, 0.1, "sine", 0.1, 0.38);
      }
    } else {
      tone(150, 0.22, "sawtooth", 0.18);
      tone(120, 0.18, "sawtooth", 0.12, 0.1);
    }
  },
  streak: (n) =>
    [523, 659, 784, 880, 1047, 1318]
      .slice(0, Math.min(n, 6))
      .forEach((f, i) => tone(f, 0.13, "sine", 0.2, i * 0.075)),
  levelUp: () =>
    [392, 523, 659, 784, 1047, 1318].forEach((f, i) =>
      tone(f, 0.18, "triangle", 0.22, i * 0.09),
    ),
  start: () =>
    [330, 392, 523, 659].forEach((f, i) =>
      tone(f, 0.13, "sine", 0.2, i * 0.07),
    ),
  end: () => {
    [523, 494, 440, 392, 330].forEach((f, i) =>
      tone(f, 0.22, "sine", 0.18, i * 0.11),
    );
    tone(220, 0.6, "sine", 0.12, 0.6);
  },
  select: () => {
    tone(600, 0.12, "triangle", 0.16);
    tone(800, 0.1, "sine", 0.14, 0.09);
  },
  countdown: () => tone(420, 0.1, "sine", 0.18),
  countdownGo: () => tone(900, 0.15, "sine", 0.22),
};
