// Sound effects, synthesised with the Web Audio API: no audio files to download or license.
// Browsers only allow audio after a tap/keypress, so main.js calls unlock() on the first one.
const KEY = 'josh-lost-again:muted';

let ctx = null;
let master = null;
let muted = false;
try {
  muted = localStorage.getItem(KEY) === '1';
} catch {
  // storage blocked: default to sound on
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlock() {
  ac();
}

export function isMuted() {
  return muted;
}

export function setMuted(m) {
  muted = m;
  try {
    localStorage.setItem(KEY, m ? '1' : '0');
  } catch {
    // ignore
  }
  if (master) master.gain.value = m ? 0 : 0.6;
}

export function toggleMuted() {
  setMuted(!muted);
  return muted;
}

/** One oscillator note with a quick attack and exponential release. */
function tone({ freq, to, type = 'sine', dur = 0.15, vol = 0.2, delay = 0, vibrato = 0 }) {
  const c = ac();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  if (vibrato) {
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 6;
    lg.gain.value = vibrato;
    lfo.connect(lg).connect(o.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

let noiseBuf = null;
function noise({ dur = 0.1, vol = 0.2, freq = 1200, q = 0.8, delay = 0, type = 'bandpass' }) {
  const c = ac();
  if (!c || muted) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0, Math.random() * 0.5);
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() {
    tone({ freq: 660, to: 880, type: 'triangle', dur: 0.07, vol: 0.12 });
  },
  blip() {
    tone({ freq: 520 + Math.random() * 120, type: 'square', dur: 0.03, vol: 0.03 });
  },
  slam() {
    noise({ dur: 0.25, vol: 0.35, freq: 180, q: 0.6, type: 'lowpass' });
    tone({ freq: 110, to: 55, type: 'sine', dur: 0.3, vol: 0.4 });
  },
  rummage() {
    for (let i = 0; i < 4; i++) noise({ dur: 0.07, vol: 0.18, freq: 900 + Math.random() * 1600, q: 1.2, delay: i * 0.07 });
  },
  recheck() {
    noise({ dur: 0.06, vol: 0.12, freq: 1400, delay: 0 });
    tone({ freq: 220, to: 180, type: 'triangle', dur: 0.16, vol: 0.1, delay: 0.04 });
  },
  pat() {
    noise({ dur: 0.05, vol: 0.22, freq: 400, q: 0.7, type: 'lowpass' });
    noise({ dur: 0.05, vol: 0.22, freq: 400, q: 0.7, type: 'lowpass', delay: 0.12 });
  },
  nope() {
    tone({ freq: 300, to: 240, type: 'square', dur: 0.12, vol: 0.06 });
  },
  /** Sad trombone: wah wah wah waaaah. Played on hints. */
  trombone() {
    const notes = [294, 277, 262, 247];
    notes.forEach((f, i) => {
      const last = i === notes.length - 1;
      tone({ freq: f, to: last ? f * 0.94 : undefined, type: 'sawtooth', dur: last ? 0.8 : 0.3, vol: 0.09, delay: i * 0.32, vibrato: last ? 6 : 0 });
    });
  },
  ding() {
    tone({ freq: 1320, type: 'sine', dur: 0.5, vol: 0.18 });
    tone({ freq: 2640, type: 'sine', dur: 0.3, vol: 0.05 });
  },
  found() {
    [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.18, delay: i * 0.09 }));
    tone({ freq: 1568, type: 'sine', dur: 0.7, vol: 0.12, delay: 0.38 });
  },
  star(i = 0) {
    tone({ freq: 880 * 2 ** (i / 4), type: 'triangle', dur: 0.25, vol: 0.16 });
  },
  fanfare() {
    const seq = [[523, 0], [523, 0.15], [523, 0.3], [698, 0.45], [880, 0.75], [784, 1.0], [1047, 1.2]];
    seq.forEach(([f, d], i) => tone({ freq: f, type: 'square', dur: i === seq.length - 1 ? 0.8 : 0.16, vol: 0.07, delay: d }));
    seq.forEach(([f, d]) => tone({ freq: f / 2, type: 'triangle', dur: 0.2, vol: 0.08, delay: d }));
  },
  pop() {
    tone({ freq: 900, to: 300, type: 'sine', dur: 0.08, vol: 0.15 });
  },
};
