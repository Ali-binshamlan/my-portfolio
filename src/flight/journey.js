import { projects } from "../components/MyProjectsData";

// محطات الرحلة: كل محطة رقم صحيح على خط واحد، والعوالم تتبدّل في منتصف المسافة بينها
const FIRST = { home: 0, exp: 1, work: 4, skills: 4 + projects.length, contact: 5 + projects.length };
export const stops = [
  { world: "home" },
  { world: "exp", n: 0 },
  { world: "exp", n: 1 },
  { world: "exp", n: 2 },
  ...projects.map((p, n) => ({ world: "work", n, id: p.id })),
  { world: "skills" },
  { world: "contact" },
];
export const LAST = stops.length - 1;
export const first = FIRST;
export const ORDER = ["home", "exp", "work", "skills", "contact"];
export const worldAt = (p) => stops[Math.min(LAST, Math.max(0, Math.round(p)))].world;

export const pathOf = (i) => {
  const s = stops[i];
  if (s.world === "work") return `/projects/${s.id}`;
  return { home: "/", exp: "/#experience", skills: "/#skills", contact: "/#contact" }[s.world];
};
export const stopOf = ({ pathname, hash }) => {
  const id = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const i = stops.findIndex((s) => s.id && s.id === id);
  if (i > 0) return i;
  if (pathname.startsWith("/projects") || hash === "#projects") return FIRST.work;
  return { "#experience": FIRST.exp, "#skills": FIRST.skills, "#contact": FIRST.contact }[hash] ?? 0;
};

export const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// حالة الطيران المشتركة (خارج React لأنها تتغيّر كل إطار)
export const fly = { p: 0, v: 0, goal: 0, push: 0, veil: 0, warp: null, hold: true, onGoal: null };

if (import.meta.env.DEV) window.__fly = fly;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function goTo(i) {
  const n = clamp(i, 0, LAST);
  if (n === fly.goal) return;
  const far = Math.abs(n - fly.p) > 1.6;
  fly.goal = n;
  fly.push = 0;
  if (reduced) {
    fly.warp = { t: 0, to: n };
  } else if (far) {
    // قفزة بعيدة: ينزلق المشهد، ثم نكمل من قرب الوجهة
    fly.warp = { t: 0, to: n - Math.sign(n - fly.p) * 0.42 };
  }
  fly.onGoal?.(n);
}

// العجلة تدفع علي قليلاً في مساره، وعند تجاوز الحد ينطلق للمحطة التالية
export function nudge(d) {
  if (fly.hold || fly.warp || Math.abs(fly.goal - fly.p) > 0.4) return;
  fly.push = clamp(fly.push + d, -0.2, 0.2);
  const dir = Math.sign(fly.push);
  if (Math.abs(fly.push) >= 0.12 && fly.goal + dir >= 0 && fly.goal + dir <= LAST) goTo(fly.goal + dir);
}

export function advance(dt) {
  if (fly.hold) return;
  const w = fly.warp;
  if (w) {
    w.t += dt / (reduced ? 0.5 : 0.9);
    if (w.t >= 0.5 && !w.done) {
      fly.p = w.to;
      fly.v = 0;
      w.done = true;
    }
    if (w.t >= 1) fly.warp = null;
    if (!w.done) return;
  }
  fly.push *= Math.exp(-dt * 3);
  const target = clamp(fly.goal + fly.push * 0.7, -0.05, LAST + 0.05);
  const crossing = worldAt(fly.p) !== worldAt(fly.goal) || Math.abs(fly.p - Math.round(fly.p)) > 0.35;
  const max = crossing ? 0.6 : 0.85;
  fly.v += ((target - fly.p) * 13 - fly.v * 7.2) * dt;
  fly.v = clamp(fly.v, -max, max);
  fly.p += fly.v * dt;
}

// مقدار انزلاق البكسلات: يكتمل عند حدود العوالم
export function smear() {
  let g = 0;
  for (let i = 0; i < ORDER.length - 1; i++) g = Math.max(g, 1 - Math.abs(fly.p - (FIRST[ORDER[i + 1]] - 0.5)) / 0.2);
  if (fly.warp) g = Math.max(g, 1 - Math.abs(fly.warp.t - 0.5) * 2);
  g = clamp(g, 0, 1);
  return g * g * (3 - 2 * g);
}

// منحنى ناعم يمر بكل النقاط: keys = [[t, [قيم...]], ...]
export function track(keys) {
  const n = keys.length;
  const m = keys.map(([t, v], i) => {
    const a = keys[Math.max(0, i - 1)];
    const b = keys[Math.min(n - 1, i + 1)];
    return v.map((_, k) => (b[1][k] - a[1][k]) / (b[0] - a[0] || 1) || 0 * t);
  });
  return (t, out) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const [t0, a] = keys[i];
    const [t1, b] = keys[i + 1];
    const h = t1 - t0;
    const s = clamp((t - t0) / h, 0, 1);
    const s2 = s * s;
    const s3 = s2 * s;
    for (let k = 0; k < a.length; k++) out[k] = (2 * s3 - 3 * s2 + 1) * a[k] + (s3 - 2 * s2 + s) * h * m[i][k] + (-2 * s3 + 3 * s2) * b[k] + (s3 - s2) * h * m[i + 1][k];
    return out;
  };
}
