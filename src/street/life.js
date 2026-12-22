// حياة الحارة: حمام يطير لما يركض علي، وجيران يطلون من الشبابيك
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mat, sm } from "./gfx";
import { rng } from "./rng";
import { armTex, neighbourTex } from "./textures";

const { clamp, damp, smoothstep } = THREE.MathUtils;
const AWAY = 3.6; // كم ثانية يبقى الحمام في الجو

export function createLife(scene, { later, draw, stopAt, plazaAt }) {
  const hits = [];
  const mesh = (parent, geo, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const group = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  // ===== الحمام
  const ball = (x, y, z, a, b, c) => new THREE.SphereGeometry(1, 12, 9).scale(a, b, c).translate(x, y, z);
  const bodyGeo = mergeGeometries([ball(0, 0.13, 0, 0.066, 0.07, 0.12), new THREE.BoxGeometry(0.075, 0.018, 0.13).rotateX(0.25).translate(0, 0.12, -0.15)]);
  const headGeo = mergeGeometries([
    ball(0, 0.24, 0.1, 0.042, 0.046, 0.046),
    new THREE.CylinderGeometry(0.03, 0.05, 0.1, 9).rotateX(0.35).translate(0, 0.19, 0.085),
  ]);
  const legGeo = mergeGeometries([
    new THREE.ConeGeometry(0.013, 0.045, 6).rotateX(Math.PI / 2).translate(0, 0.235, 0.16),
    new THREE.CylinderGeometry(0.007, 0.007, 0.08, 5).translate(-0.025, 0.04, 0.01),
    new THREE.CylinderGeometry(0.007, 0.007, 0.08, 5).translate(0.025, 0.04, 0.01),
  ]);
  const wing = new THREE.Shape([
    new THREE.Vector2(0, 0.09),
    new THREE.Vector2(0.24, 0.05),
    new THREE.Vector2(0.3, -0.06),
    new THREE.Vector2(0.13, -0.09),
    new THREE.Vector2(0, -0.09),
  ]);
  const wingGeo = new THREE.ShapeGeometry(wing).rotateX(-Math.PI / 2);
  const greys = ["#b9c2d3", "#f6f4ee", "#8f9bb3"].map((color) => mat({ color, paint: 1 }));
  const neck = mat({ color: "#3f8f86", paint: 1 });
  const beak = mat({ color: "#e4572e", paint: 1 });
  const zone = new THREE.BoxGeometry(2, 0.6, 1.6);
  const r = rng(91);
  const flocks = [
    [0.15, stopAt(1) + 3.7],
    [-0.1, stopAt(6) + 3.4],
    [0.1, stopAt(10) + 3.5],
    [0.7, plazaAt + 5.6],
  ].map(([x, z]) => {
    const root = group(scene, x, 0, -z);
    const hit = mesh(root, zone, neck, 0, 0.3, 0);
    hit.visible = false;
    const flock = { root, x, z, up: -1 };
    hits.push({ mesh: hit, scare: () => flock.up < 0 && (flock.up = 0) });
    flock.birds = Array.from({ length: 7 }, (_, k) => {
      const home = [(((k * 3) % 7) / 6 - 0.5) * 1.7 + (r() - 0.5) * 0.2, (r() - 0.5) * 1.3];
      const g = group(root, home[0], 0, home[1]);
      const lean = group(g, 0, 0, 0);
      mesh(lean, bodyGeo, greys[k % 3]);
      mesh(lean, headGeo, k % 3 === 1 ? greys[1] : neck);
      mesh(lean, legGeo, beak);
      const wings = [-1, 1].map((s) => {
        const w = mesh(lean, wingGeo, greys[k % 3], s * 0.045, 0.165, 0.01);
        w.scale.x = s;
        return w;
      });
      const side = home[0] < 0 ? -1 : 1;
      return { g, lean, wings, home, yaw: r() * 6.3, phase: r() * 6, wait: r() * 0.22, to: [side * (0.5 + r() * 1.1), 2.5 + r() * 1.2, -(1.6 + r() * 2.2)] };
    });
    return flock;
  });

  // ===== الجيران
  const dark = mat({ color: "#4a3527", dark: 0.35 });
  const lime = mat({ color: "#fbf6ea" });
  const wood = mat({ color: "#8a5530" });
  const teal = mat({ color: "#2f9aa0" });
  const bust = new THREE.PlaneGeometry(0.92, 1.15);
  const arm = new THREE.PlaneGeometry(0.3, 0.6).translate(0, 0.25, 0);
  const people = [
    [12.8, 1, 3.5],
    [stopAt(2) + 4.9, -1, 3.45],
    [stopAt(5) + 4.4, -1, 3.9],
    [stopAt(8) + 5, 1, 3.5],
    [stopAt(11) + 6, -1, 3.5],
  ].map(([z, s, y], k) => {
    // الشباك على الجدار، والجار يخرج من خلفه باتجاه الزائر
    const root = group(scene, s * 3.02, y, -z);
    mesh(root, new THREE.BoxGeometry(0.1, 1.5, 1.32), lime, 0, 0, 0);
    mesh(root, new THREE.BoxGeometry(0.14, 1.2, 1), dark, 0, 0, 0);
    mesh(root, new THREE.BoxGeometry(0.62, 0.09, 1.3), wood, -s * 0.24, -0.64, 0);
    mesh(root, new THREE.BoxGeometry(0.5, 1.2, 0.05), k % 2 ? wood : teal, -s * 0.28, 0, -0.52);
    const slide = group(root, s, -0.06, 0.05);
    const body = group(slide, 0, 0, 0);
    const hand = group(body, -s * 0.34, -0.36, 0.02);
    const hit = mesh(root, new THREE.BoxGeometry(1, 1.5, 0.6), dark, -s * 0.3, 0, 0);
    hit.visible = false;
    const p = { z, s, slide, body, hand, look: 0, duck: 0, mats: [], hit };
    hits.push({ mesh: hit, scare: null, greet: () => p.look > 0.5 && (p.duck = 1.5) });
    later(z, async () => {
      const skin = sm(await draw(() => neighbourTex(k)), { cut: 1, flat: 1 });
      const sleeve = sm(await draw(() => armTex(k)), { cut: 1, flat: 1 });
      mesh(body, bust, skin);
      mesh(hand, arm, sleeve);
      p.mats.push(skin, sleeve);
    });
    return p;
  });

  return {
    hits,
    // يرجع true لما يطير سرب الآن
    update(dt, t, hero, speed, still) {
      let took = false;
      for (const f of flocks) {
        const ahead = f.z + hero.z;
        const far = Math.hypot(hero.x - f.x, ahead);
        if (!still && f.up < 0 && far < (speed > 3.6 ? 6.8 : 2.1) && speed > 0.3) f.up = 0;
        if (f.up === 0) took = true;
        if (f.up >= 0) f.up += dt;
        const gone = f.up > AWAY;
        // يرجع السرب بعد ما يبتعد علي
        if (gone && Math.abs(ahead) > 17) f.up = -1;
        // سرب بقي خلف علي بعد قفزة على الخريطة لا يظهر أمام الكاميرا
        f.root.visible = !gone && (f.up >= 0 || ahead > -0.6) && ahead < 26;
        if (!f.root.visible) continue;
        for (const b of f.birds) {
          const e = Math.max(0, f.up - b.wait);
          const fly = f.up >= 0 && e > 0;
          const peck = Math.max(0, Math.sin(t * 1.7 + b.phase * 3)) ** 6;
          b.g.position.set(b.home[0] + b.to[0] * e, fly ? b.to[1] * e * (0.7 + e * 0.28) : 0, b.home[1] + b.to[2] * e);
          const turn = Math.atan2(b.to[0], b.to[2]);
          b.g.rotation.y = fly ? turn : b.yaw + Math.sin(t * 0.4 + b.phase) * 0.5;
          b.lean.rotation.x = fly ? -0.45 : peck * 0.95;
          b.lean.position.y = fly ? 0 : peck * 0.02;
          const flap = Math.sin(t * 34 + b.phase) * 1.05;
          b.wings.forEach((w, k) => {
            const s = k ? 1 : -1;
            w.scale.set(s * (fly ? 1.25 : 0.42), 1, 1);
            w.rotation.z = s * (fly ? flap : -1.25);
          });
        }
      }
      for (const p of people) {
        const ahead = p.z + hero.z;
        p.duck = Math.max(0, p.duck - dt);
        const want = ahead < 9.5 && ahead > 0.6 && !p.duck ? 1 : 0;
        p.look = still ? want : damp(p.look, want, want ? 3.2 : 7, dt);
        const out = smoothstep(p.look, 0, 1);
        p.slide.visible = out > 0.02;
        p.slide.position.x = p.s * (0.78 - out * 1.13);
        p.body.rotation.z = p.s * (1 - out) * 0.35 + Math.sin(t * 1.3 + p.z) * 0.03;
        p.body.rotation.y = -p.s * 0.25;
        const hi = clamp((p.look - 0.7) * 4, 0, 1);
        p.hand.rotation.z = p.s * (1.5 - hi * 1.35) + (still ? 0 : Math.sin(t * 7 + p.z) * 0.3 * hi);
        for (const m of p.mats) m.uniforms.paint.value = out;
      }
      return took;
    },
  };
}
