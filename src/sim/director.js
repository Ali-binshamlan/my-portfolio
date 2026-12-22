import * as THREE from "three";
import { animate } from "framer-motion";
import { projects } from "../components/MyProjectsData";
import { screens } from "./screens";
import { wave, ROLE, FAR } from "./wave";

// كل القيم التي يقرؤها المشهد في كل إطار. الخطوة 0 هي البداية و1..10 المشاريع
export const sim = {
  step: 0,
  busy: true,
  active: true, // الموجة تتحرك الآن (النسخ السلكية ظاهرة)
  roles: { coder: { value: ROLE.build }, home: { value: ROLE.hidden } },
  mix: { value: 0 }, // 0 الجزيئات على الأرض، 1 مجمّعة كشاشة
  burst: { value: 0 }, // موجة تفكيك الشاشة وإعادة بنائها
  reveal: { value: 0 }, // الصورة الواضحة فوق الجزيئات
  texA: { value: null },
  texB: { value: null },
  viewA: { value: new THREE.Vector2(0, 1) }, // (الإزاحة، ارتفاع النافذة) داخل اللقطة
  viewB: { value: new THREE.Vector2(0, 1) },
};

export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WAVE_EASE = [0.45, 0.05, 0.35, 1];
const cache = new Map();
const loader = new THREE.TextureLoader();

function screenOf(step) {
  const id = projects[step - 1].id;
  if (!cache.has(id)) {
    cache.set(
      id,
      loader.loadAsync(`/shots/${id}-screen.webp`).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return { tex: t, win: 640 / screens[id].h };
      })
    );
    cache.get(id).catch(() => cache.delete(id));
  }
  return cache.get(id);
}
const preload = (step) => step >= 1 && step <= projects.length && screenOf(step).catch(() => {});

const run = (u, to, duration, ease = "easeInOut", delay = 0) => animate(u.value, to, { duration, ease, delay, onUpdate: (v) => (u.value = v) });
const pause = (s) => new Promise((r) => setTimeout(r, s * 1000));

async function sweep(duration) {
  wave.uR.value = 0;
  sim.active = true;
  await run(wave.uR, 13, duration, WAVE_EASE);
  wave.uR.value = FAR;
  sim.active = false;
}

async function put(step, slot) {
  const { tex, win } = await screenOf(step);
  sim[`tex${slot}`].value = tex;
  sim[`view${slot}`].value.set(0, win);
}

// أول ظهور: المجسّم خطوط سلكية، والموجة تبنيه
export async function intro(step) {
  sim.step = step;
  if (step) await put(step, "A").catch(() => {});
  sim.roles.coder.value = ROLE.build;
  sim.roles.home.value = step ? ROLE.hidden : ROLE.enter;
  if (reduced()) {
    wave.uR.value = FAR;
    sim.mix.value = sim.reveal.value = step ? 1 : 0;
  } else {
    await pause(0.5);
    if (step) run(sim.mix, 1, 2, "easeInOut", 0.4);
    await sweep(2.6);
    if (step) await run(sim.reveal, 1, 0.5);
  }
  sim.active = false;
  sim.roles.coder.value = ROLE.stay;
  sim.busy = false;
  preload(step + 1);
  preload(step + 2);
}

// يرجع false لو كانت حركة سابقة لم تنته
export async function travel(to, onStart) {
  if (sim.busy || to === sim.step || to < 0 || to > projects.length) return false;
  sim.busy = true;
  const from = sim.step;
  try {
    if (to) await put(to, from ? "B" : "A");
  } catch {
    sim.busy = false;
    return false;
  }
  sim.step = to;
  onStart(to);
  sim.roles.home.value = !from ? ROLE.leave : !to ? ROLE.enter : ROLE.hidden;

  if (reduced()) {
    wave.uR.value = FAR;
    sim.mix.value = sim.reveal.value = to ? 1 : 0;
    if (from && to) await put(to, "A");
  } else if (!from) {
    run(sim.mix, 1, 1.9, "easeInOut", 0.25);
    await sweep(2);
    await run(sim.reveal, 1, 0.45, "easeInOut", 0.1);
  } else if (!to) {
    await run(sim.reveal, 0, 0.2);
    run(sim.mix, 0, 1.6);
    await sweep(1.9);
  } else {
    await run(sim.reveal, 0, 0.2);
    sweep(1.9);
    await run(sim.burst, 1, 1.75, "linear");
    sim.texA.value = sim.texB.value;
    sim.viewA.value.copy(sim.viewB.value);
    sim.burst.value = 0;
    await run(sim.reveal, 1, 0.4);
  }
  sim.busy = false;
  preload(to + 1);
  preload(to - 1);
  return true;
}
