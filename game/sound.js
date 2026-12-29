// Save the lagoon: four small sounds, made on the spot. Nothing plays until the visitor turns sound on.
export function createSound() {
  let ac = null, out = null, noise = null, on = false, step = 0;
  const open = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC(); out = ac.createGain(); out.gain.value = 0.35; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const env = (at, peak, len) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    g.connect(out); return g;
  };
  const note = (freq, delay, len, peak, type = 'triangle', to) => {
    const at = ac.currentTime + delay, o = ac.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    o.connect(env(at, peak, len)); o.start(at); o.stop(at + len + 0.05);
  };
  const air = (from, to, len, peak) => {
    const at = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len);
    s.connect(f); f.connect(env(at, peak, len)); s.start(at); s.stop(at + len + 0.05);
  };
  const scale = [523.25, 587.33, 659.25, 783.99, 880];
  const sounds = {
    flap: () => air(700, 260, 0.13, 0.22),
    pick: () => { const f = scale[step++ % scale.length]; note(f, 0, 0.22, 0.3); note(f * 1.5, 0.07, 0.28, 0.18, 'sine'); },
    hit: () => { note(170, 0, 0.3, 0.5, 'sine', 62); air(420, 120, 0.22, 0.3); },
    splash: () => air(1300, 300, 0.34, 0.25),
    record: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.12, 0.5, 0.26))
  };
  return {
    toggle() { on = !on; if (on && !ac && !open()) on = false; if (ac) on ? ac.resume() : ac.suspend(); if (on) sounds.pick(); return on; },
    play(name) { if (on && ac && sounds[name]) sounds[name](); },
    close() { if (ac) ac.close(); ac = null; on = false; }
  };
}
