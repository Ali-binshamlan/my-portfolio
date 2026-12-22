// قطة الحارة: مبنية من أشكال بسيطة، تلحق علي وتجلس لما يوقف
import * as THREE from "three";
import { mat } from "./gfx";

const { damp, clamp } = THREE.MathUtils;
const HIP = 0.22;

export function createCat(scene) {
  const fur = mat({ color: "#e88a3c", paint: 1 });
  const white = mat({ color: "#fdf6ea", paint: 1 });
  const black = mat({ color: "#1d1d22", paint: 1, dark: 1 });
  const pink = mat({ color: "#d9637a", paint: 1 });
  const sun = mat({ color: "#f3b61f", paint: 1 });
  const root = new THREE.Group();
  scene.add(root);
  const group = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const add = (parent, geo, m, x, y, z, k = [1, 1, 1]) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.scale.set(...k);
    parent.add(o);
    return o;
  };
  const ball = new THREE.SphereGeometry(1, 18, 14);
  const torso = group(root, 0, HIP, -0.15);
  add(torso, new THREE.CapsuleGeometry(0.088, 0.24, 6, 16).rotateX(Math.PI / 2), fur, 0, 0, 0.13);
  add(torso, ball, white, 0, -0.035, 0.25, [0.066, 0.06, 0.07]);
  const head = group(torso, 0, 0.13, 0.35);
  add(head, ball, fur, 0, 0, 0, [0.108, 0.094, 0.094]);
  add(head, ball, white, 0, -0.034, 0.066, [0.05, 0.036, 0.042]);
  add(head, ball, pink, 0, -0.012, 0.107, [0.012, 0.009, 0.008]);
  const ear = new THREE.ConeGeometry(0.042, 0.085, 4);
  const eyes = [-1, 1].map((s) => {
    const e = add(head, ear, fur, s * 0.062, 0.095, -0.005);
    e.rotation.set(-0.1, 0.78, -s * 0.24);
    return add(head, ball, black, s * 0.042, 0.018, 0.083, [0.014, 0.019, 0.01]);
  });
  const legGeo = new THREE.CapsuleGeometry(0.03, 0.15, 4, 10).translate(0, -0.095, 0);
  const legs = [
    [-0.055, 0.13],
    [0.055, 0.13],
    [-0.058, -0.15],
    [0.058, -0.15],
  ].map(([x, z]) => {
    const g = group(root, x, 0.2, z);
    add(g, legGeo, fur, 0, 0, 0);
    add(g, ball, white, 0, -0.18, 0.016, [0.034, 0.024, 0.046]);
    return g;
  });
  // الفخذان يظهران لما تجلس
  const thighs = [-1, 1].map((s) => add(root, ball, fur, s * 0.075, 0.09, -0.1, [0.06, 0.09, 0.11]));
  const tail = group(torso, 0, 0.04, -0.06);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.07, -0.13),
    new THREE.Vector3(0.02, 0.2, -0.18),
    new THREE.Vector3(0.04, 0.33, -0.13),
    new THREE.Vector3(0.03, 0.39, -0.05),
  ]);
  add(tail, new THREE.TubeGeometry(curve, 18, 0.024, 8), fur, 0, 0, 0);
  add(tail, ball, white, 0.03, 0.39, -0.05, [0.03, 0.03, 0.034]);

  // ربطة صفراء: هدية من يجمع كل الرموز
  const bow = group(torso, 0, 0.055, 0.375);
  const wing = new THREE.ConeGeometry(0.05, 0.085, 4);
  for (const s of [-1, 1]) add(bow, wing, sun, s * 0.045, 0, 0, [1, 1, 0.5]).rotation.z = (s * Math.PI) / 2;
  add(bow, ball, sun, 0, 0, 0.006, [0.02, 0.022, 0.02]);
  bow.visible = false;

  const proxy = add(root, new THREE.BoxGeometry(0.45, 0.65, 0.7), fur, 0, 0.3, 0);
  proxy.visible = false;

  let yaw = 0;
  let phase = 0;
  let sit = 1;
  let rest = 9;
  let hop = 9;
  let ready = false;
  return {
    proxy,
    pet: () => (hop = 0),
    dress: () => (bow.visible = true),
    update(dt, t, x, z) {
      const p = root.position;
      const dx = x - p.x;
      const dz = z - p.z;
      const far = Math.hypot(dx, dz);
      if (!ready || far > 9) {
        p.set(x, 0, z);
        ready = true;
        return;
      }
      const speed = far < 0.03 ? 0 : clamp(far * 3.6, 0.25, 9);
      const step = Math.min(far, speed * dt);
      if (step > 0) {
        p.x += (dx / far) * step;
        p.z += (dz / far) * step;
      }
      const moving = speed > 0.45;
      rest = moving ? 0 : rest + dt;
      const aim = moving ? Math.atan2(dx, dz) : 0.25 * Math.sin(t * 0.3);
      yaw += Math.atan2(Math.sin(aim - yaw), Math.cos(aim - yaw)) * (1 - Math.exp(-dt * 9));
      sit = damp(sit, rest > 0.35 ? 1 : 0, 9, dt);
      hop += dt;
      const jump = hop < 0.45 ? Math.sin((hop / 0.45) * Math.PI) * 0.3 : 0;
      const go = 1 - sit;
      const run = clamp((speed - 2.6) / 3, 0, 1) * go;
      phase += step * (6.5 - run * 2.6);
      p.y = jump + Math.abs(Math.sin(phase)) * 0.07 * run;
      root.rotation.y = yaw;

      torso.position.y = HIP - sit * 0.1;
      torso.rotation.x = -0.92 * sit + Math.sin(phase * 2) * 0.12 * run;
      head.rotation.set(0.86 * sit + 0.08 * Math.sin(t * 0.9), Math.sin(t * 0.55) * 0.4 * sit, Math.sin(t * 0.8) * 0.1);
      legs.forEach((g, i) => {
        const front = i < 2;
        // المشي بالتناوب، والركض بالأمامية ثم الخلفية معاً
        const walk = Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI));
        const gallop = Math.sin(phase + (front ? 0 : 2.4));
        g.rotation.x = (walk * (1 - run) * 0.55 + gallop * run * 1) * go * (moving ? 1 : 0);
        g.position.y = 0.2 + (front ? 0.1 : -0.13) * sit;
        g.position.z = front ? 0.13 - 0.1 * sit : -0.15 + 0.19 * sit;
        g.scale.y = front ? 1 + 0.5 * sit : 1 - 0.75 * sit;
      });
      thighs.forEach((m) => m.scale.set(0.06 * (0.4 + 0.6 * sit), 0.09 * (0.5 + 0.5 * sit), 0.11 * (0.4 + 0.6 * sit)));
      tail.rotation.set(0.75 * sit - 0.5 * run, 0, Math.sin(t * (1.6 + go * 3)) * 0.32);
      const blink = t % 3.7 < 0.13 ? 0.12 : 1;
      eyes.forEach((e) => (e.scale.y = 0.019 * blink));
    },
  };
}
