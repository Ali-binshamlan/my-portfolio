// الرموز المخفية في الحارة، والاحتفال لما تكتمل
import * as THREE from "three";
import { mat, sm } from "./gfx";
import { rng } from "./rng";
import { stops } from "./route";
import { SYMBOLS } from "./symbols";
import { FLAGS, pieceTex } from "./textures";

const { lerp, smoothstep } = THREE.MathUtils;
const SIZE = 0.46;
const POP = 0.95;
const PARTY = 7;

export function createPieces(scene, found, draw) {
  const geo = new THREE.PlaneGeometry(SIZE, SIZE);
  const thread = mat({ color: "#333", dark: 0.75 });
  const near = new THREE.SphereGeometry(0.42, 8, 6);
  const list = SYMBOLS.map(({ mark, string }, k) => {
    const root = new THREE.Group();
    const tile = new THREE.Group();
    root.add(tile);
    scene.add(root);
    if (string) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.3, 0.014), thread);
      line.position.y = 0.85;
      tile.add(line);
    }
    // مساحة الضغط أكبر من القطعة، حتى يسهل لمسها بالإصبع
    const hit = new THREE.Mesh(near);
    hit.visible = false;
    root.add(hit);
    root.visible = !found.includes(k);
    return { root, tile, hit, mark, k, pop: root.visible ? 0 : POP };
  });
  const make = async (p) => {
    // أول قطعة ملوّنة حتى ينتبه لها الزائر، والباقي بالرصاص
    const m = new THREE.Mesh(geo, sm(await draw(() => pieceTex(p.k, p.mark, FLAGS[(p.k + 2) % 4])), { cut: 1, flat: 1, glow: 0.7, paint: p.k ? 0 : 1 }));
    p.tile.add(m);
  };

  // قصاصات ملوّنة
  const r = rng(77);
  const scrap = new THREE.PlaneGeometry(0.09, 0.14);
  const inks = [...FLAGS, "#8c5bd6"].map((color) => mat({ color, paint: 1, flat: 1, glow: 0.6 }));
  const scraps = Array.from({ length: 90 }, (_, k) => {
    const o = new THREE.Mesh(scrap, inks[k % 5]);
    o.visible = false;
    o.userData = { x: r() * 2 - 1, y: r(), z: 3 + r() * 5, fall: 1.1 + r() * 0.8, spin: 2 + r() * 4, phase: r() * 6 };
    scene.add(o);
    return o;
  });
  let party = PARTY;

  return {
    list,
    make,
    // مكان كل قطعة حسب شكل الشاشة
    place(narrow) {
      for (const { root, k } of list) {
        const { wide, tall, stop } = SYMBOLS[k];
        const [x, y, z] = wide.map((v, j) => lerp(v, tall[j], narrow > 0.5 ? 1 : 0));
        root.position.set(x, y, -stops[stop].at - z);
      }
    },
    collect(k) {
      const p = list[k];
      if (p.pop) return false;
      p.pop = 0.001;
      return true;
    },
    celebrate: () => (party = 0),
    update(dt, t, cam) {
      for (const p of list) {
        if (!p.root.visible) continue;
        if (!p.pop) {
          // تهتز كل فترة قصيرة، كأنها تنادي
          const beat = (t + p.k * 1.3) % 3.4;
          p.tile.rotation.z = beat < 0.8 ? Math.sin(beat * 24) * 0.2 * (1 - beat / 0.8) : 0;
          continue;
        }
        p.pop += dt;
        const e = p.pop / POP;
        p.tile.rotation.set(0, e * e * 9, 0);
        p.tile.position.y = smoothstep(e, 0, 0.6) * 0.6;
        p.tile.scale.setScalar(Math.max(0.001, (1 + 0.7 * smoothstep(e, 0, 0.35)) * (1 - smoothstep(e, 0.6, 1))));
        p.root.visible = e < 1;
      }
      if (party >= PARTY) return;
      party += dt;
      const spread = Math.min(1, cam.aspect);
      for (const o of scraps) {
        const u = o.userData;
        const { z } = u;
        const y = 2.6 + u.y * 5 - party * u.fall * 1.5;
        o.visible = party < PARTY && y > -2.4;
        o.position.set(cam.position.x + u.x * z * 0.75 * spread + Math.sin(party * 2 + u.phase) * 0.2, cam.position.y + y, cam.position.z - z);
        o.rotation.set(party * u.spin, party * u.spin * 0.7 + u.phase, u.phase);
      }
    },
  };
}
