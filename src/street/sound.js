// أصوات مولّدة بالكود، بدون ملفات: خطوات على الحجر، ورقة تنشق، وعصافير
export function createSound() {
  let ctx = null;
  let out = null;
  let noise = null;
  let birds = 0;
  let on = false;

  const wake = () => {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = 0;
      out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
  };
  // دفعة ضجيج مفلترة: أساس الخطوة والورقة
  const burst = (at, { type = "bandpass", from, to = from, q = 1, gain, attack = 0.002, length }) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + length);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(f).connect(g).connect(out);
    src.start(at, Math.random() * 0.4, length + 0.05);
  };
  const chirp = () => {
    clearTimeout(birds);
    if (!on) return;
    const t = ctx.currentTime + 0.05;
    const base = 2600 + Math.random() * 1500;
    const n = 2 + Math.floor(Math.random() * 4);
    for (let k = 0; k < n; k++) {
      const at = t + k * (0.11 + Math.random() * 0.05);
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(base, at);
      o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.35), at + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, at + 0.09);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.035, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);
      o.connect(g).connect(out);
      o.start(at);
      o.stop(at + 0.12);
    }
    birds = setTimeout(chirp, 2500 + Math.random() * 6000);
  };

  const sleep = () => ctx && (document.hidden ? ctx.suspend() : ctx.resume());
  document.addEventListener("visibilitychange", sleep);

  return {
    set(v) {
      on = v;
      if (v) wake();
      if (!ctx) return;
      out.gain.setTargetAtTime(v ? 0.9 : 0, ctx.currentTime, 0.05);
      chirp();
    },
    // رفرفة الحمام
    wings() {
      if (!on || ctx.state !== "running") return;
      for (let k = 0; k < 16; k++)
        burst(ctx.currentTime + k * 0.055 + Math.random() * 0.02, { from: 700 + Math.random() * 500, q: 0.7, gain: 0.9 * (1 - k / 18), length: 0.05 });
    },
    step(run) {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime;
      const soft = 0.8 + Math.random() * 0.4;
      burst(t, { from: 210 * soft, q: 1.4, gain: run ? 3 : 2.1, length: 0.09 });
      burst(t + 0.012, { from: 1900 * soft, q: 0.8, gain: run ? 0.4 : 0.26, length: 0.05 });
    },
    meow() {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime;
      const k = 0.92 + Math.random() * 0.2;
      const o = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = "sawtooth";
      f.type = "bandpass";
      f.Q.value = 3.5;
      for (const [at, pitch, mouth] of [
        [0, 480, 900],
        [0.14, 720, 2100],
        [0.34, 660, 1700],
        [0.6, 420, 800],
      ]) {
        o.frequency.linearRampToValueAtTime(pitch * k, t + at + 0.001);
        f.frequency.linearRampToValueAtTime(mouth * k, t + at + 0.001);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.1);
      g.gain.setValueAtTime(0.4, t + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      o.connect(f).connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.65);
    },
    // نغمة صاعدة مع كل رمز، ولحن قصير لما تكتمل
    chime(n, done) {
      if (!on || ctx.state !== "running") return;
      const scale = [523, 587, 659, 784, 880, 1047, 1319];
      const notes = done ? [0, 2, 3, 5, 3, 5, 6] : [n, n + 2];
      notes.forEach((k, j) => {
        const at = ctx.currentTime + j * 0.12;
        for (const [ratio, gain] of [
          [1, 0.22],
          [3, 0.05],
        ]) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.frequency.value = scale[k] * ratio;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(gain, at + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
          o.connect(g).connect(out);
          o.start(at);
          o.stop(at + 0.75);
        }
      });
    },
    rip() {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime;
      for (let k = 0; k < 9; k++) burst(t + k * 0.045, { type: "highpass", from: 1200 + k * 260, gain: 0.12 + Math.random() * 0.12, length: 0.07 });
    },
    close() {
      on = false;
      clearTimeout(birds);
      document.removeEventListener("visibilitychange", sleep);
      ctx?.close();
    },
  };
}
