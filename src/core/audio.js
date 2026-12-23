// Audio context, engine sound and beeps

// ---- audio
let AC, eng, eg;
function audio() {
  if (AC) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    eng = AC.createOscillator();
    eng.type = 'sawtooth';
    const lp = AC.createBiquadFilter();
    lp.frequency.value = 320;
    eg = AC.createGain();
    eg.gain.value = 0;
    eng.connect(lp).connect(eg).connect(AC.destination);
    eng.start();
  } catch (e) {
    AC = null;
  }
}
function snd(f, d, ty = 'sine', v = 0.12) {
  if (!AC) return;
  const o = AC.createOscillator(),
    a = AC.createGain();
  o.type = ty;
  o.frequency.value = f;
  a.gain.value = v;
  a.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + d);
  o.connect(a).connect(AC.destination);
  o.start();
  o.stop(AC.currentTime + d);
}
