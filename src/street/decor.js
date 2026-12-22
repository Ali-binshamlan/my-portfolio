// زينة المناسبات: فوانيس ملوّنة، ورايات قماش
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mat, sm } from "./gfx";
import { cloth, lanterns } from "./occasion";
import { clothTex } from "./textures";

const GLASS = ["#e4572e", "#2f9aa0", "#f3b61f", "#8c5bd6", "#2f62d8"];
export const PENNANTS = { founding: ["#8c2f2b", "#f6e7c8", "#1f6b45", "#f6e7c8"], national: ["#1f8a4c", "#ffffff", "#1f8a4c", "#ffffff"] }[cloth];

export async function buildDecor({ scene, gate, rope, later, draw, stopAt, plazaAt, contactAt }) {
  const sway = [];
  const iron = mat({ color: "#333", dark: 0.75 });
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

  if (lanterns) {
    const V = (x, y) => new THREE.Vector2(x, y);
    const glass = new THREE.LatheGeometry([V(0.1, -0.25), V(0.19, 0.02), V(0.11, 0.2)], 6).toNonIndexed();
    glass.computeVertexNormals();
    const ribs = Array.from({ length: 6 }, (_, k) => {
      const a = (k * Math.PI) / 3;
      const line = new THREE.CatmullRomCurve3(
        [-0.25, 0.02, 0.2].map((y, j) => new THREE.Vector3(Math.sin(a) * [0.1, 0.19, 0.11][j], y, Math.cos(a) * [0.1, 0.19, 0.11][j])),
        false,
        "catmullrom",
        0,
      );
      return new THREE.TubeGeometry(line, 6, 0.011, 4);
    });
    const metal = mergeGeometries([
      ...ribs,
      new THREE.CylinderGeometry(0.03, 0.15, 0.13, 6).translate(0, 0.265, 0),
      new THREE.SphereGeometry(0.035, 8, 6).translate(0, 0.35, 0),
      new THREE.CylinderGeometry(0.12, 0.14, 0.05, 6).translate(0, -0.275, 0),
      new THREE.TorusGeometry(0.045, 0.01, 5, 12).translate(0, 0.42, 0),
    ]);
    const inks = GLASS.map((color) => mat({ color, glow: 0.8 }));
    let n = 0;
    const lantern = (parent, x, y, z, k = 1) => {
      const g = group(parent, x, y, z);
      g.scale.setScalar(k);
      mesh(g, glass, inks[n++ % 5]);
      mesh(g, metal, iron);
      return g;
    };
    // حبل بعرض الحارة تتدلى منه فوانيس بأطوال مختلفة
    const line = (z, y, xs) => {
      rope(new THREE.Vector3(-3.1, y, -z), new THREE.Vector3(3.1, y, -z), 0.08, 0);
      xs.forEach((x, k) => {
        const drop = 0.3 + ((k * 2 + 1) % 3) * 0.24;
        const top = group(scene, x, y - 0.07, -z);
        mesh(top, new THREE.BoxGeometry(0.014, drop, 0.014), iron, 0, -drop / 2, 0);
        lantern(top, 0, -drop - 0.42, 0);
        sway.push(top);
      });
    };
    line(8.7, 5.5, [-2.35, 2.35]);
    line(13.4, 6.4, [-1.9, -0.7, 0.6, 1.9]);
    for (const i of [2, 5, 7, 9, 11, 13]) line(stopAt(i) + 3, 5.7, [-2.3, -1.1, 0.1, 1.2, 2.3]);
    for (const x of [-2.55, 2.55]) lantern(gate, x, 3.5, 1.55, 2);
    // فوانيس كبيرة على الأرض في الساحة
    for (const [x, z, k] of [
      [-4.4, plazaAt + 8, 3.6],
      [4.9, plazaAt + 9.5, 3.2],
      [-2.7, contactAt + 1.4, 2.4],
      [4.5, contactAt + 3.6, 2.8],
    ])
      lantern(scene, x, 0.3 * k, -z, k);
  }

  if (cloth) {
    const flag = new THREE.PlaneGeometry(0.86, 2.1, 6, 10).translate(0, -1.05, 0);
    const wood = mat({ color: "#8a5530" });
    let look;
    const banner = (x, y, z, k = 1) => {
      const g = group(scene, x, y, z);
      g.scale.setScalar(k);
      mesh(g, new THREE.BoxGeometry(1.15, 0.05, 0.05), wood);
      later(-z, async () => {
        look ??= draw(() => clothTex(cloth));
        mesh(g, flag, sm(await look, { cut: 1, flat: 1, sway: 0.8 }), 0, 0, 0.01);
      });
      return g;
    };
    for (const s of [-1, 1]) banner(s * 2.5, 5.3, -9.6);
    for (const i of [2, 5, 7, 9, 11, 13]) for (const s of [-1, 1]) banner(s * 2.5, 5.1, -stopAt(i) - 5.9);
    for (const [x, z, k] of [
      [-4.6, plazaAt + 8, 1.7],
      [5, plazaAt + 9.5, 1.7],
      [-3, contactAt + 1.6, 1.3],
      [4.7, contactAt + 3.6, 1.3],
    ]) {
      banner(x, 2.75 * k, -z, k);
      mesh(scene, new THREE.CylinderGeometry(0.04, 0.05, 2.9 * k, 8), wood, x, 1.45 * k, -z - 0.05);
    }
  }
  return sway;
}
