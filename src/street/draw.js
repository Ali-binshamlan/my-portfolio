// أدوات رسم يدوي: كل لوح له طبقتان، حبر وتلوين
import * as THREE from "three";
import { rng } from "./rng";

let q = 1;
// جودة الرسومات: أصغر على الجوال حتى لا تمتلئ الذاكرة
export const setQuality = (v) => {
  q = v;
};
export function sheet(w, h, seed, fn, base = "#fff") {
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    return c;
  };
  const ci = mk(),
    cp = mk(),
    i = ci.getContext("2d"),
    p = cp.getContext("2d"),
    r = rng(seed);
  i.scale(q, q);
  p.scale(q, q);
  i.fillStyle = "#fff";
  i.fillRect(0, 0, w, h);
  if (base) {
    p.fillStyle = base;
    p.fillRect(0, 0, w, h);
  }
  i.lineCap = i.lineJoin = "round";
  const D = {
    i,
    p,
    r,
    w,
    h,
    path(pts, lw = 3, a = 0.95, j = 1.6) {
      for (let k = 0; k < 2; k++) {
        i.strokeStyle = `rgba(22,24,30,${k ? a * 0.45 : a})`;
        i.lineWidth = lw * (k ? 0.6 : 0.8 + r() * 0.35);
        i.beginPath();
        pts.forEach(([x, y], n) => {
          if (!n) return i.moveTo(x + (r() - 0.5) * j, y + (r() - 0.5) * j);
          const [a0, b0] = pts[n - 1],
            L = Math.hypot(x - a0, y - b0),
            s = Math.max(1, Math.round(L / 46));
          for (let q = 1; q <= s; q++) {
            const t = q / s;
            i.lineTo(a0 + (x - a0) * t + (r() - 0.5) * j * 1.5, b0 + (y - b0) * t + (r() - 0.5) * j * 1.5);
          }
        });
        i.stroke();
      }
    },
    line(a, b, c, d, lw, al, j) {
      D.path(
        [
          [a, b],
          [c, d],
        ],
        lw,
        al,
        j,
      );
    },
    rect(x, y, w, h, lw, al, j) {
      D.path(
        [
          [x - 2, y],
          [x + w + 2, y],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x + w, y - 2],
          [x + w, y + h + 2],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x + w + 2, y + h],
          [x - 2, y + h],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x, y + h + 2],
          [x, y - 2],
        ],
        lw,
        al,
        j,
      );
    },
    archPts(x, y, w, h, pt = 0.62) {
      const o = [
        [x, y + h],
        [x, y + w * pt],
      ];
      for (let k = 1; k < 12; k++) {
        const t = Math.PI * (1 - k / 12);
        o.push([x + w / 2 + (Math.cos(t) * w) / 2, y + w * pt - Math.sin(t) * w * pt]);
      }
      o.push([x + w, y + w * pt], [x + w, y + h]);
      return o;
    },
    poly(pts, c) {
      p.fillStyle = c;
      p.beginPath();
      pts.forEach(([x, y], n) => (n ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.closePath();
      p.fill();
    },
    wipe(pts) {
      i.fillStyle = "#fff";
      i.beginPath();
      pts.forEach(([x, y], n) => (n ? i.lineTo(x, y) : i.moveTo(x, y)));
      i.closePath();
      i.fill();
    },
    fill(x, y, w, h, c) {
      p.fillStyle = c;
      p.fillRect(x, y, w, h);
    },
    hatch(x, y, w, h, gap = 9, a = 0.5, lw = 1.4) {
      i.save();
      i.beginPath();
      i.rect(x, y, w, h);
      i.clip();
      for (let k = -h; k < w; k += gap * (0.8 + r() * 0.4))
        D.path(
          [
            [x + k, y + h],
            [x + k + h * 0.8, y],
          ],
          lw,
          a,
          1,
        );
      i.restore();
    },
    black(x, y, w, h) {
      i.fillStyle = "rgba(24,26,32,.9)";
      i.fillRect(x, y, w, h);
    },
    text(t, x, y, size, o = {}) {
      const f = `${o.weight || 400} ${size}px ${o.font || "Londrina Solid"}`;
      for (const g of [i, p]) {
        g.font = f;
        g.textAlign = o.align || "center";
        g.textBaseline = "middle";
      }
      if (o.outline) {
        i.lineWidth = o.outline;
        i.strokeStyle = "#16181e";
        i.fillStyle = "#fff";
        i.fillText(t, x, y);
        i.strokeText(t, x, y);
        i.lineWidth = o.outline * 0.35;
        i.strokeText(t, x + 3, y - 2);
        p.fillStyle = o.color || "#2f62d8";
        p.fillText(t, x, y);
      } else {
        i.fillStyle = "#16181e";
        i.fillText(t, x, y);
        p.fillStyle = o.color || "#16181e";
        p.fillText(t, x, y);
      }
    },
  };
  fn(D);
  const tx = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    t.colorSpace = THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  return { ink: tx(ci), paint: tx(cp), w, h };
}
