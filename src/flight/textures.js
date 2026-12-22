import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// عشوائية ثابتة حتى يتكرر نفس الشكل في كل زيارة
export function random(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

let soft;
export const softDot = () =>
  (soft ??= canvasTex(128, 128, (g) => {
    const G = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    G.addColorStop(0, "rgba(255,255,255,1)");
    G.addColorStop(0.4, "rgba(255,255,255,.35)");
    G.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = G;
    g.fillRect(0, 0, 128, 128);
  }));

let beam;
export const shaftTex = () =>
  (beam ??= canvasTex(128, 512, (g) => {
    const I = g.createImageData(128, 512);
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 128; x++) {
        const v = y / 512;
        const dx = Math.abs(x / 127 - 0.5) / (0.13 + v * 0.37);
        const i = (y * 128 + x) * 4;
        I.data[i] = I.data[i + 1] = I.data[i + 2] = 255;
        I.data[i + 3] = Math.max(0, 1 - dx * dx) * (1 - v) ** 1.1 * Math.min(1, v * 14) * 255;
      }
    g.putImageData(I, 0, 0);
  }));

// ---------- أبراج طينية بطراز شبام ----------
const COLS = 8;
const ROWS = 12;
let wall;
export function facade() {
  if (wall) return wall;
  const rnd = random(7);
  const W = COLS * 64;
  const H = ROWS * 96;
  const at = (c, r) => [c * 64 + 19, r * 96 + 18];
  const map = canvasTex(W, H, (g) => {
    g.fillStyle = "#97958f";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? "20,14,8" : "255,250,240"},${rnd() * 0.07})`;
      g.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 60, 1 + rnd() * 4);
    }
    // آثار مطر رأسية على الطين
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(30,22,14,${rnd() * 0.08})`;
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 5, 60 + rnd() * 240);
    }
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const [x, y] = at(c, r);
        g.fillStyle = "#cfccc3";
        g.beginPath();
        g.roundRect(x - 6, y - 8, 38, 72, [14, 14, 2, 2]);
        g.fill();
        g.fillStyle = "#15191a";
        g.beginPath();
        g.roundRect(x, y, 26, 56, [12, 12, 0, 0]);
        g.fill();
        g.fillStyle = "#4d473e";
        g.fillRect(x + 11.5, y, 3, 56);
        g.fillRect(x, y + 20, 26, 3);
        g.fillRect(x, y + 38, 26, 3);
      }
  });
  const lights = (amount) => {
    const t = canvasTex(W, H, (g) => {
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++)
          if (rnd() < amount) {
            const [x, y] = at(c, r);
            g.fillStyle = rnd() < 0.7 ? "#e0a05a" : "#f0c890";
            for (const [a, b] of [[0, 0], [14.5, 0], [0, 23], [14.5, 23], [0, 41], [14.5, 41]]) g.fillRect(x + a, y + b, 11.5, 15);
          }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return (wall = { map, few: lights(0.05), many: lights(0.3) });
}

const CLAY = new THREE.Color("#ffffff");
const LIME = new THREE.Color("#ffffff").multiplyScalar(1.75);

function box(w, h, d, taper, uvs, color, y0) {
  const g = new THREE.BoxGeometry(w, h, d, 1, 5, 1);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  const nr = g.attributes.normal;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = 1 - (1 - taper) * ((p.getY(i) + h / 2) / h);
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
    const cap = Math.abs(nr.getY(i)) > 0.5 || !uvs;
    const span = Math.abs(nr.getX(i)) > 0.5 ? d : w;
    // الأسطح بلا نوافذ تأخذ بقعة طين سادة من الخامة
    uv.setXY(i, cap ? 0.004 : (uv.getX(i) * Math.max(2, Math.round(span * 1.05))) / COLS, cap ? 0.004 : (uv.getY(i) * Math.round(h * 0.72)) / ROWS);
    color.toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.translate(0, h / 2 + y0, 0);
  g.computeVertexNormals();
  return g;
}

export function towerGeometry(list) {
  const parts = [];
  const m = new THREE.Matrix4();
  for (const { x, z, y = 0, w = 4, h = 14, d = 4, ry = 0, taper = 0.88 } of list) {
    const set = [box(w, h, d, taper, true, CLAY, y)];
    const tw = w * taper;
    const td = d * taper;
    set.push(box(tw * 1.035, 0.9, td * 1.035, 1, false, LIME, y + h - 0.75)); // الشريط الجيري الأبيض
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const c = box(0.32, 0.75, 0.32, 0.45, false, LIME, y + h + 0.1);
      c.translate((a * tw) / 2.05, 0, (b * td) / 2.05);
      set.push(c);
    }
    m.makeRotationY(ry).setPosition(x, 0, z);
    for (const g of set) parts.push(g.applyMatrix4(m));
  }
  const out = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return out;
}

// كتابة مضيئة على حجر
export function faceTex(text, w, h, { size = 90, y = 46, x = 40, color = "#fff" } = {}) {
  const rnd = random(text.length * 97 + 3);
  return canvasTex(w, h, (g) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd() * 0.02})`;
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 80, 1 + rnd() * 2);
    }
    g.fillStyle = color;
    g.font = `500 ${size}px "Host Grotesk Variable", sans-serif`;
    g.textBaseline = "top";
    g.letterSpacing = "-3px";
    g.fillText(text, x, y);
  });
}
